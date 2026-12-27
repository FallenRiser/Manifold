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
import CoverageLab from "@/components/labs/CoverageLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { INTERVAL_PROBLEMS } from "@/content/inference/intervals";

const r = String.raw;
export const metadata = {
  title: "What 95% means — Manifold",
  description:
    "The z-interval, and what its 95% promises: a long-run rate of the recipe across test sets you did not draw, not a probability about the one interval in front of you. On the world, ten thousand test sets per size show the rate, the 1/√n law, and the reading most people get wrong: a fresh test set's score lands inside your 95% interval only 83% of the time. Four worked examples, then thirteen problems with complete solutions.",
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
  textAlign: "right", padding: "6px 0 6px 18px", color: "var(--muted)", fontWeight: 500,
  borderBottom: "1px solid var(--border-strong)", whiteSpace: "nowrap",
};
const td: React.CSSProperties = {
  textAlign: "right", padding: "5px 0 5px 18px", color: "var(--ink)", borderBottom: "1px solid var(--border)",
  fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
};
// test cases for a 95% half-width of at most m: ceil((1.96 sigma / m)^2), sigma^2 = 0.84 x 0.16 or the worst case 1/4
const SIZE_TABLE: [string, string, string][] = [
  ["±0.03", "574", "1,068"],
  ["±0.02", "1,291", "2,401"],
  ["±0.01", "5,164", "9,604"],
  ["±0.005", "20,653", "38,416"],
];

export default function What95MeansPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>What 95% means</>}
        intro={<>Your 500 cases scored 0.824, and the last three pages built everything needed to say how far that could
          be from the truth. This page builds the first interval and pins down what its &ldquo;95%&rdquo; promises. That
          sentence is misread more often than any other in statistics, and the world, where the truth is known, lets you
          test every reading of it.</>}
      />

      <div className="lesson">
        <h2>From a spread to an interval</h2>
        <p>
          On the <Link href="/learn/statistical-inference/the-standard-normal" style={link}>standard-normal page</Link>, a
          score <M>{String.raw`\hat p`}</M> on <M>n</M> test cases was approximately normal around the true accuracy{" "}
          <M>p</M>, with standard error <M>{String.raw`\sigma/\sqrt n`}</M> and <M>{String.raw`\sigma = \sqrt{p(1-p)}`}</M>.
          So in 95% of test sets, <M>{String.raw`\hat p`}</M> lands within 1.96 standard errors of <M>p</M>. Turn the
          sentence around: in 95% of test sets, <M>p</M> lies within 1.96 standard errors of <M>{String.raw`\hat p`}</M>.
          That is the interval <M>{String.raw`\hat p \pm 1.96\,\sigma/\sqrt n`}</M>.
        </p>
        <p>
          One thing is missing: <M>{String.raw`\sigma`}</M> involves the unknown <M>p</M>. Plug in{" "}
          <M>{String.raw`\hat p`}</M>, so <M>{String.raw`\sqrt{\hat p(1-\hat p)}`}</M>, the spread of the 500 zeros and
          ones, stands in for <M>{String.raw`\sigma`}</M>. With 500 cases this costs almost nothing. With a handful of
          scores it costs a lot, which is the{" "}
          <Link href="/learn/statistical-inference/students-t" style={link}>last page&rsquo;s</Link> subject, and for an
          accuracy near 0 or 1 or on few cases it fails in its own way, which a later page fixes. The cell builds your test
          set&rsquo;s intervals at three levels:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeYours} withLibrary={codeYoursLib} />
        <CodeOutput label="output · both tabs print this">{outYours}</CodeOutput>

        <p>
          Your 95% interval runs from 0.7906 to 0.8574, and it contains the truth, 0.84293. In practice nobody can check
          that last line: you get one test set, one interval, and no world to compare it with. Whatever the 95% promises
          has to be a promise about the recipe.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            If <M>{String.raw`\bar x`}</M> is normal, or approximately so, with mean <M>{String.raw`\mu`}</M> and standard
            deviation <M>{String.raw`\sigma/\sqrt n`}</M>, and <M>z</M> is the standard normal&rsquo;s{" "}
            <M>{String.raw`(1 - \alpha/2)`}</M>-quantile, then the <strong>z-interval</strong>{" "}
            <M>{String.raw`\bar x \pm z\,\sigma/\sqrt n`}</M> is a <M>{String.raw`(1-\alpha)`}</M> confidence interval
            for <M>{String.raw`\mu`}</M>:
          </p>
          <MathBlock>{String.raw`P\!\left(\bar x - z\frac{\sigma}{\sqrt n} \le \mu \le \bar x + z\frac{\sigma}{\sqrt n}\right) = 1 - \alpha.`}</MathBlock>
          <p>
            The probability is over the sample: the interval is random and <M>{String.raw`\mu`}</M> is fixed. The width,{" "}
            <M>{String.raw`2z\sigma/\sqrt n`}</M>, shrinks like <M>{String.raw`1/\sqrt n`}</M>, and a half-width of at most{" "}
            <M>m</M> needs <M>{String.raw`n \ge (z\sigma/m)^2`}</M>. For an accuracy,{" "}
            <M>{String.raw`\sigma = \sqrt{p(1-p)} \le \tfrac12`}</M>, estimated by{" "}
            <M>{String.raw`\sqrt{\hat p(1-\hat p)}`}</M> when <M>n</M> is large.
          </p>
        </div>

        <h2>The 95% belongs to the recipe</h2>
        <p>
          The experiment real data never allows is the repeat: draw a fresh test set, build its interval, and do it ten
          thousand times. The world allows it. The next cell does it at four test-set sizes and four levels, and it also
          asks a second question of every 95% interval. First, a prediction about that second question.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>You build a 95% interval from your 500 cases. A colleague scores the same model on a fresh test set of
            500. How often does their score land inside your interval?</>}
          options={["About 95%", "About 90%", "About 83%", "About 70%"]}
          nudge="Locked in. The last column of the cell below answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeCover} />
        <CodeOutput>{outCover}</CodeOutput>

        <p>
          Read along the 500 row. The 80%, 90%, 95% and 99% intervals contain the truth 80.6%, 89.2%, 95.1% and 99.0% of
          the time. That is what the level means, and all it means: a long-run rate of the recipe over test sets you did not
          draw. At 2,000 cases the rates are 80.3%, 89.8%, 95.0% and 99.0%. At 50 cases the 95% interval slips to 90.7%,
          because an accuracy near 0.84 on 50 cases is too lumpy and too lopsided to be treated as normal, and plugging in{" "}
          <M>{String.raw`\hat p`}</M> makes it worse. The page on an interval for an accuracy shows why and builds one that
          holds.
        </p>
        <p>
          The third column is the <M>{String.raw`1/\sqrt n`}</M> law. The half-width times <M>{String.raw`\sqrt n`}</M>{" "}
          stays between 0.70 and 0.71 across a forty-fold range of <M>n</M>; it is{" "}
          <M>{String.raw`1.96\,\sigma = 1.96 \times 0.364 = 0.713`}</M>. Four times the cases buy half the width, and a
          hundred times the cases a tenth of it.
        </p>
        <p>
          The last column answers the prediction. A fresh test set&rsquo;s score lands inside your 95% interval between
          82.9% and 84.2% of the time, not 95%. Your interval is centred on your score, which is off by a random amount,
          and the next score is off by its own random amount. Their difference is <M>{String.raw`\sqrt2`}</M> times as noisy
          as either, and 1.96 standard errors of room hold only 83.4% of it (problem 10). The interval is built to catch
          the truth, which stays put.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>At 500 cases and 95%, draw several hundreds and watch the running tally settle near 0.95 while single
            hundreds wander. Change the level and watch the misses change; change the cases per test set and watch the
            intervals shrink while the miss rate stays. Then ask about the next test set&rsquo;s score instead.</>}
          insight={<>Over all 2,000 test sets of 500, the 95% intervals cover 95.2% of the time, yet single hundreds
            show anywhere from 2 to 8 misses, which is ordinary binomial noise (problem 6). At 50 cases the intervals are
            three times as wide as at 500. They miss 10% of the time, and 80 of the 2,000 reach above 1.0, two signs that
            this recipe strains when cases are few. Asked about the next score, the same 95% intervals hold it 82 to 84% of
            the time at every size.</>}
        >
          <CoverageLab />
        </LabFrame>

        <h2>Four readings of one interval</h2>
        <p>Your 95% interval is 0.7906 to 0.8574. Here are four common ways of reading it. Only the first is right, and it invites a step too far:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>&ldquo;The recipe that produced it catches the truth 95% of the time.&rdquo;</strong> Right, and that
            is the whole promise. &ldquo;So there is a 95% chance the true accuracy is between 0.7906 and 0.8574&rdquo; is
            the step too far. The true accuracy is one fixed number, and this interval either contains it or does not (it
            does, as only the world knows). A statement of the second kind needs a prior belief about the accuracy; a
            Bayesian credible interval makes one, and with lots of data and a flat prior its numbers come out close to
            these.
          </li>
          <li>
            <strong>&ldquo;95% of cases score inside it.&rdquo;</strong> Single cases are right or wrong, 1 or 0, and
            none of them lands between 0.79 and 0.86. The interval is about the average, not about the cases.
          </li>
          <li>
            <strong>&ldquo;A repeat will land inside it 95% of the time.&rdquo;</strong> About 83%, as the cell measured.
            For a range that catches a future score you need a wider interval, by a factor of <M>{String.raw`\sqrt2`}</M> at
            the same level.
          </li>
          <li>
            <strong>&ldquo;It covers everything that could be off.&rdquo;</strong> It covers sampling noise only. A test
            set drawn from the wrong population gives a tight interval around the wrong number; the{" "}
            <Link href="/learn/statistical-inference" style={link}>first page of this track</Link> showed a random split
            that overstated a model by ten points, and no interval could have warned of it.
          </li>
        </ul>

        <Callout color={MINT} title="Why 95% and not 94%">
          <p style={{ marginBottom: 0 }}>
            Nothing in the mathematics picks 95%. It became the default through Ronald Fisher&rsquo;s tables in the 1920s,
            where a deviation of about two standard errors was offered as a convenient line, and the habit stuck. The level
            is a trade. A 99% interval from your test set runs from 0.7801 to 0.8679, a third wider than the 95% one; an 80%
            interval is narrower and misses one time in five. Choose by what a miss costs. A bound on a safety metric that
            will be quoted for a year deserves more confidence than a quick comparison during tuning.
          </p>
        </Callout>

        <h2>How many cases for a given width</h2>
        <p>
          Turn the width around. To pin an accuracy near 0.84 down to <M>{String.raw`\pm m`}</M> at 95% takes{" "}
          <M>{String.raw`n \ge (1.96 \times 0.367/m)^2`}</M> test cases. Before you know the accuracy, the worst case{" "}
          <M>{String.raw`p = \tfrac12`}</M> gives <M>{String.raw`n \ge (0.98/m)^2`}</M>, which is always enough:
        </p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}>95% half-width</th>
                <th style={th}>accuracy near 0.84</th>
                <th style={th}>worst case</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_TABLE.map(([m, a, b]) => (
                <tr key={m}>
                  <td style={{ ...td, textAlign: "left", paddingLeft: 0, color: "var(--muted)" }}>{m}</td>
                  <td style={td}>{a}</td>
                  <td style={td}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p>
          Halving the margin quadruples the cases. Pinning an accuracy to two decimal places, ±0.005, takes more than
          20,000 test cases, which is why the third decimal of a score on a few thousand cases is almost always noise.
        </p>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.824, 0.0170, 0.7906, 0.8574"
          title="Your test set's interval"
          technique="p̂ ± z · √(p̂(1 − p̂)/n): the spread of 0/1 values is √(p(1 − p))"
          given={<>The model gets 412 of your 500 test cases right. Give a 95% interval for its true accuracy.</>}
          read={<>An interval for a mean, where the values are 1 (right) and 0 (wrong), so the mean is the accuracy and the
            spread is <M>{String.raw`\sqrt{p(1-p)}`}</M>.</>}
          plan={<>Estimate <M>p</M> by <M>{String.raw`\hat p`}</M>, plug it into the standard error, and reach 1.96
            standard errors each way.</>}
          steps={[
            { do: <>Find the observed accuracy.</>, math: r`\hat p = \frac{412}{500} = 0.824` },
            { do: <>Its standard error:</>, math: r`\text{SE} = \sqrt{\frac{0.824 \cdot 0.176}{500}} = 0.01703` },
            { do: <>For 95%, go 1.96 standard errors to both sides.</>, math: r`1.96 \cdot 0.01703 = 0.0334` },
            { do: <>Take it away, and add it.</>, math: r`0.824 - 0.0334 = 0.7906, \qquad 0.824 + 0.0334 = 0.8574` },
          ]}
          answer={<>The true accuracy lies between 0.7906 and 0.8574, with 95% confidence.</>}
          check={<>The cell printed the same interval. Using the true <M>{String.raw`\sigma`}</M>, which only the world
            knows, the standard error would be 0.0163 instead of 0.0170: with 500 cases the plug-in barely matters.</>}
          trap={<>Reporting &ldquo;0.824 with a 95% chance of being within 0.033 of the truth&rdquo;. The 95% belongs to
            the recipe; this interval either contains the truth or it does not.</>}
        />

        <Worked
          n={2}
          verify="5164, 9604"
          title="How many cases for ±1 point?"
          technique="invert the half-width: n ≥ (zσ/m)², rounded up; p(1 − p) ≤ 1/4 for a worst case"
          given={<>You expect an accuracy of about 0.84 and want a 95% interval of ±0.01. How many test cases do you need
            (use <M>{String.raw`z = 1.96`}</M>)? How many guarantee ±0.01 whatever the accuracy turns out to be?</>}
          read={<>A planning question: the data do not exist yet, so the standard error has to come from a guess.</>}
          plan={<>Solve <M>{String.raw`1.96\sqrt{p(1-p)/n} \le 0.01`}</M> for <M>n</M>, once with{" "}
            <M>{String.raw`p = 0.84`}</M> and once with the largest possible <M>{String.raw`p(1-p)`}</M>, which is{" "}
            <M>{String.raw`\tfrac14`}</M>.</>}
          parts={[
            {
              title: <>If the accuracy is about 0.84</>,
              steps: [
                { do: <>The half-width should be at most 0.01.</>, math: r`1.96\sqrt{\frac{0.84 \cdot 0.16}{n}} \le 0.01` },
                { do: <>Square both sides, and solve for <M>{r`n`}</M>.</>, math: r`n \ge \frac{1.96^2 \cdot 0.84 \cdot 0.16}{0.01^2} = 5163.1` },
                { do: <>Round up.</> },
              ],
              so: <>5,164 cases</>,
            },
            {
              title: <>Whatever the accuracy is</>,
              steps: [
                { do: <><M>{r`p(1 - p)`}</M> is largest at <M>{r`p = \tfrac12`}</M>, where it’s <M>{r`\tfrac14`}</M>. Use that for the worst case.</>, math: r`n \ge \frac{1.96^2 \cdot 0.25}{0.01^2} = 9604` },
              ],
              so: <>9,604 cases</>,
            },
          ]}
          answer={<>5,164 test cases if the accuracy is near 0.84; 9,604 guarantee ±0.01 for any accuracy.</>}
          check={<>Your 500 cases gave ±0.0334. For ±0.01 the width must shrink by 3.34 times, which takes{" "}
            <M>{String.raw`3.34^2 = 11.2`}</M> times the cases: about 5,600, close to 5,164 (the rest is the
            difference between 0.824 and 0.84).</>}
          trap={<>Planning with ±0.01 as a standard error rather than a half-width. That gives 1,344 cases and an interval
            of ±0.0196, twice the margin you wanted.</>}
        />

        <Worked
          n={3}
          verify="1, 0.3585, 0.6415"
          title="Twenty teams, twenty intervals"
          technique="independent intervals miss independently: the misses are binomial"
          given={<>Twenty teams each build a 95% interval for their own model&rsquo;s accuracy, on independent test sets.
            What is the expected number of intervals that miss their truth? What is the chance that none miss, and that at
            least one does?</>}
          read={<>Each interval is a coin that comes up &ldquo;miss&rdquo; with probability 0.05, and the coins are
            independent.</>}
          plan={<>The number of misses is binomial with <M>{String.raw`n = 20`}</M>, <M>{String.raw`p = 0.05`}</M>.
            &ldquo;None miss&rdquo; is all twenty covering.</>}
          parts={[
            {
              title: <>The expected number of misses</>,
              steps: [
                { do: <>Each interval misses with chance 0.05, and there are 20.</>, math: r`20 \cdot 0.05 = 1` },
              ],
              so: <>1</>,
            },
            {
              title: <>None misses</>,
              steps: [
                { do: <>All twenty have to cover, each with chance 0.95. They’re independent, so multiply.</>, math: r`0.95^{20} = 0.3585` },
              ],
              so: <>0.3585</>,
            },
            {
              title: <>At least one misses</>,
              steps: [
                { do: <>That’s the opposite.</>, math: r`1 - 0.3585 = 0.6415` },
              ],
              so: <>0.6415</>,
            },
          ]}
          answer={<>One miss is expected. All twenty cover with probability 0.3585, and at least one misses with
            probability 0.6415.</>}
          check={<>Each 95% interval is right most of the time, but a collection of them is likely to contain a miss,
            and nobody can tell which one it is. The page on many comparisons returns to this.</>}
          trap={<>Reading &ldquo;95% each&rdquo; as &ldquo;95% all together&rdquo;. A report quoting twenty intervals is
            more likely than not to hold at least one that misses.</>}
        />

        <Worked
          n={4}
          verify="0.7960, 682"
          title="A shipping bar of 0.80"
          technique="a one-sided bound spends all of α in one tail: use the 95% point, 1.645"
          given={<>A team ships a model only if its accuracy is at least 0.80 with 95% confidence. Your test set gives
            412 of 500. Does the model clear the bar? If later test sets keep scoring 0.824, how many cases would it take
            (use 1.645)?</>}
          read={<>Only one direction matters, so the question asks for a one-sided lower bound, not a two-sided
            interval.</>}
          plan={<>Lower bound <M>{String.raw`\hat p - 1.645\,\text{SE}`}</M>. Then solve{" "}
            <M>{String.raw`1.645\sqrt{0.824 \times 0.176/n} \le 0.824 - 0.80`}</M> for <M>n</M>.</>}
          parts={[
            {
              title: <>Does it clear the bar?</>,
              steps: [
                { do: <>Only the lower side matters, so all of the 5% goes there. The multiplier is 1.645.</> },
                { do: <>The accuracy is 0.824, and its standard error 0.01703.</>, math: r`0.824 - 1.645 \cdot 0.01703 = 0.7960` },
              ],
              so: <>No. 0.7960 is just below 0.80.</>,
            },
            {
              title: <>How many cases would do?</>,
              steps: [
                { do: <>The lower bound may be <M>{r`0.824 - 0.80 = 0.024`}</M> below the score.</>, math: r`1.645\sqrt{\frac{0.824 \cdot 0.176}{n}} \le 0.024` },
                { do: <>Square, and solve for <M>{r`n`}</M>.</>, math: r`n \ge \frac{1.645^2 \cdot 0.824 \cdot 0.176}{0.024^2} = 681.3` },
              ],
              so: <>682 cases</>,
            },
          ]}
          answer={<>The lower bound is 0.7960, so the model does not clear 0.80 on 500 cases. At the same score, 682 cases
            would.</>}
          check={<>The one-sided 95% bound equals the lower end of the two-sided 90% interval, which the first cell
            printed: 0.7960.</>}
          trap={<>Using the two-sided 95% interval&rsquo;s lower end, 0.7906. That bound is 97.5% confident, stricter than
            the rule asked for, and needs 968 cases instead of 682 to clear the bar.</>}
        />

        <Practice
          problems={INTERVAL_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>z</M> is 1.645, 1.960 or 2.576 for 90%, 95% or 99% unless a problem says
            otherwise, and accuracies are treated as normal with the plug-in standard error. The third band has
            progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Two noisy estimates are √2 times as noisy as one.</strong> Comparing a new score with an old interval
            adds the new score&rsquo;s noise to the old one&rsquo;s.
          </li>
          <li>
            <strong>Draws without replacement are negatively correlated.</strong> The covariances shrink the variance by{" "}
            <M>{String.raw`(N-n)/(N-1)`}</M>, which is negligible until the test set is a real fraction of the world.
          </li>
          <li>
            <strong>A worst case has a real level.</strong> <M>{String.raw`p(1-p) \le \tfrac14`}</M> makes an interval safe;
            standardising its cutoff against the true spread shows how much safer than it claims.
          </li>
          <li>
            <strong>Standard errors add in quadrature.</strong> The difference of two independent estimates has standard
            error <M>{String.raw`\sqrt{\sigma_1^2 + \sigma_2^2}/\sqrt n`}</M>, less than the sum, so overlapping intervals
            are not evidence of no difference.
          </li>
        </ul>

        <Proof title="why the recipe covers 1 − α, why plugging in an estimate is safe for large n, and why a repeat lands inside 83% of the time">
          <p>
            <strong>Coverage.</strong> The two events below are the same event written two ways, because each inequality
            can be rearranged into the other:
          </p>
          <MathBlock>{String.raw`\left\{\left|\frac{\bar x - \mu}{\sigma/\sqrt n}\right| \le z\right\} = \left\{\bar x - z\frac{\sigma}{\sqrt n} \le \mu \le \bar x + z\frac{\sigma}{\sqrt n}\right\}.`}</MathBlock>
          <p>
            The left one has probability <M>{String.raw`2\Phi(z) - 1 = 1 - \alpha`}</M> when <M>{String.raw`\bar x`}</M> is
            normal, so the right one does too. When <M>{String.raw`\bar x`}</M> is only approximately normal, by the central
            limit theorem, the coverage is approximately <M>{String.raw`1-\alpha`}</M>, and the error shrinks as{" "}
            <M>n</M> grows.
          </p>
          <p>
            <strong>Plugging in.</strong> With an estimate <M>{String.raw`\hat\sigma`}</M> the interval covers when{" "}
            <M>{String.raw`|Z|\,\sigma/\hat\sigma \le z`}</M>, where <M>Z</M> is the standardised mean. A consistent estimate
            has <M>{String.raw`\sigma/\hat\sigma \to 1`}</M>, so for large <M>n</M> the event approaches{" "}
            <M>{String.raw`|Z| \le z`}</M> and the coverage approaches <M>{String.raw`1-\alpha`}</M>. For small <M>n</M> the
            ratio is noisy and, for normal data, exactly what turns <M>Z</M> into Student&rsquo;s t.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>A repeat.</strong> Two independent estimates <M>{String.raw`\hat p_1, \hat p_2`}</M>, each normal with
            mean <M>p</M> and standard error <M>{String.raw`\sigma_p`}</M>, have a difference that is normal with mean 0 and
            standard error <M>{String.raw`\sqrt2\,\sigma_p`}</M>. So{" "}
            <M>{String.raw`P(|\hat p_2 - \hat p_1| \le z\sigma_p) = 2\Phi(z/\sqrt2) - 1`}</M>, which at{" "}
            <M>{String.raw`z = 1.96`}</M> is <M>{String.raw`2\Phi(1.386) - 1 = 0.834`}</M>. Nothing here depends on{" "}
            <M>n</M>, which is why the cell found 83% at every size.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            The plug-in standard error worked because 500 cases estimate <M>{String.raw`\sigma`}</M> well. Five fold scores
            or ten seeds do not, and the z-interval built from them covers far less than it claims. The{" "}
            <Link href="/learn/statistical-inference/t-intervals" style={link}>next page</Link> builds the t-interval for
            that case, and applies it to cross-validation scores, where independence also fails.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Every score is a sample", href: "/learn/statistical-inference" },
            { label: "The standard normal and z-scores", href: "/learn/statistical-inference/the-standard-normal" },
            { label: "Student's t", href: "/learn/statistical-inference/students-t" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Confidence intervals (linear regression)", href: "/learn/linear-regression/confidence-intervals" },
            { label: "The evaluation checklist", href: "/learn/evaluation/the-evaluation-checklist" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/students-t", label: "Student's t" }}
          next={{ href: "/learn/statistical-inference/t-intervals", label: "Intervals when σ is unknown" }}
        />
      </div>
    </article>
  );
}

const codeYours = `from statistics import NormalDist

x = right[test]                        # your 500 cases: True where the model is right
n, p_hat = x.size, x.mean()
se = np.sqrt(p_hat * (1 - p_hat) / n)  # for 0/1 values the spread is sqrt(p(1 - p))
print(f"your test set: {x.sum()} of {n} right, p_hat = {p_hat:.3f}, standard error {se:.4f}")
for level in (0.90, 0.95, 0.99):
    z = NormalDist().inv_cdf(1 - (1 - level) / 2)
    print(f"  {level:.0%} interval: {p_hat:.3f} +- {z:.3f} x {se:.4f} = {p_hat - z * se:.4f} to {p_hat + z * se:.4f}")
print(f"the truth, which only the world knows: {right.mean():.5f}")`;

const codeYoursLib = `from scipy.stats import norm

x = right[test]
n, p_hat = x.size, x.mean()
se = np.sqrt(p_hat * (1 - p_hat) / n)
print(f"your test set: {x.sum()} of {n} right, p_hat = {p_hat:.3f}, standard error {se:.4f}")
for level in (0.90, 0.95, 0.99):
    lo, hi = norm.interval(level, loc=p_hat, scale=se)
    print(f"  {level:.0%} interval: {p_hat:.3f} +- {norm.ppf(1 - (1 - level) / 2):.3f} x {se:.4f} = {lo:.4f} to {hi:.4f}")
print(f"the truth, which only the world knows: {right.mean():.5f}")`;

const outYours = `your test set: 412 of 500 right, p_hat = 0.824, standard error 0.0170
  90% interval: 0.824 +- 1.645 x 0.0170 = 0.7960 to 0.8520
  95% interval: 0.824 +- 1.960 x 0.0170 = 0.7906 to 0.8574
  99% interval: 0.824 +- 2.576 x 0.0170 = 0.7801 to 0.8679
the truth, which only the world knows: 0.84293`;

const codeCover = `from statistics import NormalDist

p = right.mean()                       # the truth
z = {lv: NormalDist().inv_cdf(1 - (1 - lv) / 2) for lv in (0.80, 0.90, 0.95, 0.99)}
rng = np.random.default_rng(8)
print("    n   95% half-width   times sqrt(n)   covers at 80%      90%      95%      99%   next score inside")
for n in (50, 100, 500, 2000):
    # 10,000 fresh test sets of n cases, each case drawn independently from the world
    p_hat = np.concatenate([right[rng.integers(0, N, (1000, n))].mean(axis=1) for _ in range(10)])
    se = np.sqrt(p_hat * (1 - p_hat) / n)
    cover = [np.mean(np.abs(p_hat - p) <= z[lv] * se) for lv in z]
    # does the NEXT test set's score land inside this one's 95% interval?
    nxt = np.mean(np.abs(p_hat[1:] - p_hat[:-1]) <= z[0.95] * se[:-1])
    half = z[0.95] * se.mean()
    print(f"{n:>5}   {half:>14.4f}   {half * np.sqrt(n):>13.3f}   {cover[0]:>13.4f}   {cover[1]:>6.4f}"
          f"   {cover[2]:>6.4f}   {cover[3]:>6.4f}   {nxt:>17.4f}")`;

const outCover = `    n   95% half-width   times sqrt(n)   covers at 80%      90%      95%      99%   next score inside
   50           0.0989           0.700          0.7383   0.8746   0.9068   0.9641              0.8314
  100           0.0707           0.707          0.7835   0.8925   0.9510   0.9805              0.8286
  500           0.0319           0.712          0.8055   0.8919   0.9514   0.9900              0.8360
 2000           0.0159           0.713          0.8029   0.8981   0.9500   0.9903              0.8416`;
