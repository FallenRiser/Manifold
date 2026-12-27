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
import NormalLab from "@/components/labs/NormalLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { NORMAL_PROBLEMS } from "@/content/inference/normal";

const r = String.raw;
export const metadata = {
  title: "The standard normal and z-scores — Manifold",
  description:
    "Subtract the mean, divide by the standard deviation, and almost every statistic in inference reads off one curve, the standard normal CDF Φ. Worked on the world's test-set score, where Φ with a half step lands within 0.0005 of the exact answer, and on a test set's mean loss, whose long tail keeps its two tails lopsided even at 2,000 cases. Symmetry, critical values, the central limit theorem applied, and what a z-score does not do. Four worked examples, then thirteen problems with complete solutions.",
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
  textAlign: "right", padding: "6px 0 6px 14px", color: "var(--muted)", fontWeight: 500,
  borderBottom: "1px solid var(--border-strong)", whiteSpace: "nowrap",
};
const td: React.CSSProperties = {
  textAlign: "right", padding: "6px 0 6px 14px", color: "var(--ink)", borderBottom: "1px solid var(--border)",
  fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
};
const PHI_TABLE: [string, string][] = [
  ["0", "0.5000"], ["0.5", "0.6915"], ["1", "0.8413"], ["1.2816", "0.9000"], ["1.5", "0.9332"], ["1.6449", "0.9500"],
  ["1.96", "0.9750"], ["2", "0.9772"], ["2.3263", "0.9900"], ["2.5758", "0.9950"], ["3", "0.9987"],
];

export default function TheStandardNormalPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>The standard normal and z-scores</>}
        intro={<>The last page answered how unusual your test set&rsquo;s 412 is, but with a CDF built for one setting:
          500 cases, this world, this accuracy. Change the size of the test set or the model and you need a new
          staircase. This page replaces all of them with one curve. Subtract the mean, divide by the standard
          deviation, and almost every statistic in this track reads off the same CDF, the standard normal&rsquo;s{" "}
          <M>{String.raw`\Phi`}</M>.</>}
      />

      <div className="lesson">
        <h2>One curve for every score</h2>
        <p>
          Take <M>K</M> again, the number right on a test set of 500. Its mean is{" "}
          <M>{String.raw`500 \times 0.84293 = 421.465`}</M> and its standard deviation 8.116: the{" "}
          <Link href="/learn/statistical-inference" style={link}>first page&rsquo;s</Link> standard error counted in
          cases instead of as a share, with a factor of 0.995 because a test set never draws the same case twice. The{" "}
          <strong>z-score</strong> of a value <M>k</M> is its distance from the mean in standard deviations,{" "}
          <M>{String.raw`z = (k - \mu)/\sigma`}</M>, and your 412 sits at <M>{String.raw`z = -1.166`}</M>. The claim of
          this page is that <M>{String.raw`P(K \le k)`}</M> is close to <M>{String.raw`\Phi(z)`}</M>, where{" "}
          <M>{String.raw`\Phi`}</M> is one fixed curve that knows nothing about test sets. The cell puts the two side
          by side:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeScore} withLibrary={codeScoreLib} />
        <CodeOutput label="output · both tabs print this">{outScore}</CodeOutput>

        <p>
          Read the middle columns first. <M>{String.raw`\Phi(z)`}</M> runs low down the whole left half, by about a
          tenth: at 412 it gives 0.1218 against the exact 0.1352. The last column repairs nearly all of it.{" "}
          <M>K</M> is a whole number, so the bar for 412 covers 411.5 to 412.5, and &ldquo;412 or fewer&rdquo; ends at
          412.5, not at 412. Standardise that edge instead, the <strong>half step</strong> (or continuity correction),
          and the normal gives 0.1347, within 0.0005 of the exact answer; every row lands within 0.006. The last line
          is the normal&rsquo;s most quoted promise checked against the truth: 95% of test sets within 1.96 standard
          deviations of the mean. The exact share is 95.16%.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            The <strong>standard normal</strong> <M>Z</M> has density{" "}
            <M>{String.raw`\varphi(z) = e^{-z^2/2}/\sqrt{2\pi}`}</M> on the whole line, mean 0 and standard deviation 1.
            Its CDF, <M>{String.raw`\Phi(z) = P(Z \le z)`}</M>, has no formula in elementary functions; it is computed
            or read from a table. The curve is symmetric about 0, so
          </p>
          <MathBlock>{String.raw`\Phi(-z) = 1 - \Phi(z), \qquad P(|Z| \le z) = 2\Phi(z) - 1.`}</MathBlock>
          <p>
            If <M>X</M> is normal with mean <M>{String.raw`\mu`}</M> and standard deviation <M>{String.raw`\sigma`}</M>,
            its <strong>z-score</strong> <M>{String.raw`Z = (X - \mu)/\sigma`}</M> is standard normal, so every
            probability and quantile of <M>X</M> is one of <M>Z</M>:
          </p>
          <MathBlock>{String.raw`P(X \le x) = \Phi\!\left(\frac{x - \mu}{\sigma}\right), \qquad Q_X(u) = \mu + \sigma\,\Phi^{-1}(u).`}</MathBlock>
          <p>
            By the <strong>central limit theorem</strong>, a sum or mean of many independent values is approximately
            normal whatever the values look like, so its z-score is approximately standard normal. The numbers to
            know: <M>{String.raw`\Phi^{-1}(0.95) = 1.645`}</M>, <M>{String.raw`\Phi^{-1}(0.975) = 1.960`}</M>,{" "}
            <M>{String.raw`\Phi^{-1}(0.995) = 2.576`}</M>; and 68.27%, 95.45% and 99.73% of <M>Z</M> lies within 1, 2 and
            3 of 0.
          </p>
        </div>

        <h2>Reading Φ forwards and backwards</h2>
        <p>
          Since <M>{String.raw`\Phi`}</M> has no formula, it is tabulated, and symmetry halves the table: it only needs
          positive <M>z</M>. The values the rest of the track leans on:
        </p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13.5 }}>
            <tbody>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}><M>z</M></th>
                {PHI_TABLE.map(([z]) => <td key={z} style={{ ...td, color: "var(--muted)" }}>{z}</td>)}
              </tr>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}><M>{String.raw`\Phi(z)`}</M></th>
                {PHI_TABLE.map(([z, v]) => <td key={z} style={td}>{v}</td>)}
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          A negative <M>z</M> is read by symmetry, <M>{String.raw`\Phi(-1.5) = 1 - 0.9332 = 0.0668`}</M>; an upper
          tail is a complement; a two-sided tail is twice a one-sided one. Running the table backwards gives the{" "}
          <strong>critical values</strong>: the <M>z</M> that leaves 5% above it is 1.645, the one that leaves 2.5% above
          it, and so 5% outside <M>{String.raw`\pm z`}</M>, is 1.96. Computers do the same without a table. The error
          function in every maths library gives <M>{String.raw`\Phi(z) = \tfrac12\big(1 + \operatorname{erf}(z/\sqrt2)\big)`}</M>,
          and since <M>{String.raw`\Phi`}</M> only rises, its inverse can be found by halving an interval until it is
          tiny:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeCrit} withLibrary={codeCritLib} />
        <CodeOutput label="output · both tabs print this">{outCrit}</CodeOutput>

        <p>
          One curve, so one set of numbers, whatever the statistic. Within one standard deviation of the mean lies about
          two-thirds of any normal variable, within two about 95%, within three all but 0.27%. That is why a
          z-score is the universal currency of the chapters ahead. The 412 on 500 cases, a mean loss, a difference
          between two models: put each in standard deviations from what you expected, and the same 1.96 decides
          whether it is surprising.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>On test sets of 500 cases, the normal says 2.5% of mean losses land more than 1.96 standard errors
            above the world&rsquo;s mean loss, and 2.5% more than 1.96 below. What do 20,000 simulated test sets
            show?</>}
          options={["2.5% and 2.5%", "About 2.9% above, 1.9% below", "About 1.9% above, 2.9% below", "About 5% above, none below"]}
          nudge="Locked in. Switch the lab to a test set's mean loss, choose 500 cases and ask for the middle 95%."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>Start at the score on 500 cases: slide <M>k</M> and compare <M>{String.raw`\Phi(z)`}</M> and{" "}
            <M>{String.raw`\Phi`}</M> at <M>{String.raw`k + \tfrac12`}</M> with the exact value. Drop to 5 cases. Then
            switch to the mean loss, ask for the middle 95%, and step the size up from 5 to 2,000.</>}
          insight={<>The score is a sum of zeros and ones, and by 500 cases it is close to normal: with the half step,
            0.1347 against the exact 0.1352. At 5 cases the bars are as wide as the curve is tall, and no score at all
            lies above the normal&rsquo;s 95% range. The mean loss averages a long-tailed quantity and converges far more
            slowly. At 5 cases none of the 20,000 test sets falls below the range and 5.1% lie above it. At 500 it is
            1.9% below and 2.9% above. Even at 2,000 the upper tail still holds 2.8%.</>}
        >
          <NormalLab />
        </LabFrame>

        <h2>Why the normal keeps turning up</h2>
        <p>
          The <Link href="/learn/math-foundations/lln-and-clt" style={link}>central limit theorem</Link> is the reason
          one curve serves so many statistics. Take <M>n</M> independent values with mean <M>{String.raw`\mu`}</M> and
          standard deviation <M>{String.raw`\sigma`}</M>. Their mean has standard deviation{" "}
          <M>{String.raw`\sigma/\sqrt n`}</M>, and as <M>n</M> grows the CDF of its z-score,{" "}
          <M>{String.raw`(\bar X - \mu)/(\sigma/\sqrt n)`}</M>, approaches <M>{String.raw`\Phi`}</M>, whatever shape a
          single value has. A test-set score is <M>n</M> times the mean of <M>n</M> zeros and ones, which is why it
          came out so close above. The theorem says nothing, though, about how large <M>n</M> must be. The cell
          measures that for a test set&rsquo;s mean loss, drawing each case independently from the world:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeClt} />
        <CodeOutput>{outClt}</CodeOutput>

        <p>
          One case&rsquo;s loss is nothing like normal: most cases cost almost nothing and a few cost a great deal. On 5
          cases the normal&rsquo;s 95% range starts below zero, at a mean loss no test set can have, and misses the real
          upper tail. The approximation improves with <M>n</M>, but the two tails converge from opposite sides: too few
          test sets fall below the range and too many above it, because the long right tail of the losses survives
          averaging longer than anything else. A mean&rsquo;s lopsidedness shrinks only like{" "}
          <M>{String.raw`1/\sqrt n`}</M>. At 500 cases the total outside is 4.8%, close to the promised 5%, but split
          1.9% and 2.9%. For a 0/1 score, 500 cases is plenty. For a heavy-tailed mean it is barely enough, and the
          chapters on intervals come back to this when they need the upper and lower tail separately.
        </p>

        <Callout color={MINT} title="Standardising changes the units, not the shape">
          <p>
            A z-score is a ruler, not a transformation into normality. scikit-learn&rsquo;s{" "}
            <Link href="/learn/data-workflow/scaling-and-transforms" style={link}>StandardScaler</Link> computes
            exactly <M>{String.raw`(x - \text{mean})/\text{sd}`}</M> for every column. Whether &ldquo;beyond 1.96&rdquo;
            then means 5% depends entirely on the shape the column had before:
          </p>
          <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeScaler} />
          <CodeOutput>{outScaler}</CodeOutput>
          <p style={{ marginBottom: 0 }}>
            The world&rsquo;s ten features are close to normal, and between 4.4% and 6.2% of each lies beyond 1.96. The
            losses keep their long tail through the rescaling: 4.55% lie above +1.96 and none below &minus;1.96,
            because no loss is negative and the lowest z-score is &minus;0.62. A &ldquo;more than 3 standard
            deviations&rdquo; outlier rule, which promises to flag 0.27% of normal data, flags 2.52% of these
            losses, more than nine times as many.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Values of <M>{String.raw`\Phi`}</M> come from the table above or a
          calculator. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.0912, 0.7871, 0.8497"
          title="Seeds: standardise, then read Φ both ways"
          technique="standardise every value; symmetry for negative z; 'the best p' is the (1 − p)-quantile, μ + σΦ⁻¹(1 − p)"
          given={<>Retraining a model with different random seeds gives validation accuracies that are close to normal,
            with mean 0.842 and standard deviation 0.006. What share of seeds score above 0.85? Between 0.835 and 0.85?
            Above what accuracy do the best 10% of seeds land?</>}
          read={<>Three questions about one normal variable: two forwards, from a value to a probability, and one
            backwards, from a probability to a value.</>}
          plan={<>Standardise each value and read <M>{String.raw`\Phi`}</M>, turning negative <M>z</M> into positive by
            symmetry. The best 10% sit above the 90th percentile, <M>{String.raw`\mu + \sigma\,\Phi^{-1}(0.9)`}</M>.</>}
          parts={[
            {
              title: <>Above 0.85</>,
              steps: [
                { do: <>How many standard deviations is 0.85 above the mean?</>, math: r`z = \frac{0.85 - 0.842}{0.006} = 1.333` },
                { do: <>The table gives the area on the left. You want the right.</>, math: r`1 - \Phi(1.333) = 1 - 0.9088 = 0.0912` },
              ],
              so: <>9.1%</>,
            },
            {
              title: <>Between 0.835 and 0.85</>,
              steps: [
                { do: <>Standardise the other end too.</>, math: r`z = \frac{0.835 - 0.842}{0.006} = -1.167` },
                { do: <>The table has no negative numbers. Use the symmetry.</>, math: r`\Phi(-1.167) = 1 - \Phi(1.167) = 1 - 0.8783 = 0.1217` },
                { do: <>Subtract the two areas.</>, math: r`0.9088 - 0.1217 = 0.7871` },
              ],
              so: <>78.7%</>,
            },
            {
              title: <>The best 10%</>,
              steps: [
                { do: <>Now go backwards. The best 10% lie above the 90th percentile, and there <M>{r`z = 1.2816`}</M>.</>, math: r`0.842 + 1.2816 \cdot 0.006 = 0.8497` },
              ],
              so: <>Above 0.8497</>,
            },
          ]}
          answer={<>9.1% of seeds score above 0.85, 78.7% between 0.835 and 0.85, and the best 10% score above
            0.8497.</>}
          check={<>The interval runs from 1.17 standard deviations below the mean to 1.33 above, a little wider than the
            68% within one each way, and 0.787 fits. The 90th percentile is 1.28 standard deviations up, between 1
            (the 84th) and 1.645 (the 95th).</>}
          trap={<>Using <M>{String.raw`\Phi^{-1}(0.1) = -1.2816`}</M> for &ldquo;the best 10%&rdquo;. That gives 0.8343, the
            line the <em>worst</em> 10% fall below. &ldquo;The top <M>p</M>&rdquo; is the upper tail, so it is the{" "}
            <M>{String.raw`(1-p)`}</M>-quantile.</>}
        />

        <Worked
          n={2}
          verify="0.0478, 0.0567, 0.0601"
          title="A count, a curve, and the half step"
          technique="a whole-number count k covers k − ½ to k + ½: standardise the edge of the event, not the count"
          given={<>A model with true accuracy 0.9 is scored on 400 independent cases. Approximate the chance it gets 350
            or fewer right, first by standardising 350, then with the half step. Compare both with the exact binomial
            sum.</>}
          read={<>A count, so a staircase, approximated by a smooth curve. The question is where the curve should
            stop.</>}
          plan={<>The count has mean <M>{String.raw`np`}</M> and standard deviation{" "}
            <M>{String.raw`\sqrt{np(1-p)}`}</M>. &ldquo;350 or fewer&rdquo; is every bar up to and including 350, and
            that bar ends at 350.5. <em>The alternative</em>, the exact sum{" "}
            <M>{String.raw`\sum_{k \le 350}\binom{400}{k}0.9^k\,0.1^{400-k}`}</M>, has 351 terms and needs a computer.</>}
          parts={[
            {
              title: <>Without the half step</>,
              steps: [
                { do: <>Find the mean and the standard deviation of the count.</>, math: r`400 \cdot 0.9 = 360, \qquad \sqrt{400 \cdot 0.9 \cdot 0.1} = \sqrt{36} = 6` },
                { do: <>Standardise 350.</>, math: r`\frac{350 - 360}{6} = -1.667, \qquad \Phi(-1.667) = 0.0478` },
              ],
              so: <>0.0478</>,
            },
            {
              title: <>With the half step</>,
              steps: [
                { do: <>The bar for 350 reaches from 349.5 to 350.5. “350 or fewer” includes the whole bar, so stop at 350.5.</>, math: r`\frac{350.5 - 360}{6} = -1.583, \qquad \Phi(-1.583) = 0.0567` },
              ],
              so: <>0.0567</>,
            },
            {
              title: <>Compare</>,
              steps: [
                { do: <>The computer adds up all 351 terms of the binomial.</> },
              ],
              so: <>0.0601. The half step gets closer.</>,
            },
          ]}
          answer={<>0.0478 without the half step and 0.0567 with it; the exact chance is 0.0601.</>}
          check={<>The half step cuts the error from 0.0123 to 0.0034, almost three-quarters of it. What remains is skew:
            at <M>{String.raw`p = 0.9`}</M> the count&rsquo;s longer tail is its left one, the side being asked about, so
            the symmetric normal still runs a little low. The world&rsquo;s score leans the same way, and its exact 0.1352
            sits just above the normal&rsquo;s 0.1347.</>}
          trap={<>Standardising 350 itself. &ldquo;At most 350&rdquo; includes the whole bar at 350, which reaches
            350.5; &ldquo;fewer than 350&rdquo; would end at 349.5. Write the event as a stretch of the line before
            standardising, and the edge is never in doubt.</>}
        />

        <Worked
          n={3}
          verify="0.0228, 76.63"
          title="Variances add, standard deviations don't"
          technique="independent normals sum to a normal: means add and variances add"
          given={<>A request passes through a feature lookup taking <M>{String.raw`N(20, 3^2)`}</M> ms and then a model
            call taking <M>{String.raw`N(45, 4^2)`}</M> ms, independently. The service times out at 75 ms. How often does
            a request time out? What is the 99th percentile of the total time?</>}
          read={<>A sum of two independent normal variables. The sum is normal too (the proof at the bottom shows why);
            the only question is its standard deviation.</>}
          plan={<>Means add. For independent variables variances add, so the total&rsquo;s variance is{" "}
            <M>{String.raw`3^2 + 4^2`}</M>. Then standardise as usual.</>}
          parts={[
            {
              title: <>How often does it time out?</>,
              steps: [
                { do: <>The means add.</>, math: r`20 + 45 = 65` },
                { do: <>The variances add, and not the standard deviations.</>, math: r`3^2 + 4^2 = 25, \qquad \sqrt{25} = 5` },
                { do: <>Standardise the 75 ms.</>, math: r`z = \frac{75 - 65}{5} = 2` },
                { do: <>Take the area on the right.</>, math: r`1 - \Phi(2) = 0.0228` },
              ],
              so: <>2.28% of the time</>,
            },
            {
              title: <>The 99th percentile</>,
              steps: [
                { do: <>For 99%, <M>{r`z`}</M> is 2.3263. Go that many standard deviations up from the mean.</>, math: r`65 + 2.3263 \cdot 5 = 76.63` },
              ],
              so: <>76.63 ms</>,
            },
          ]}
          answer={<>2.28% of requests time out, and 99% finish within 76.63 ms.</>}
          check={<>The total&rsquo;s standard deviation, 5, is less than <M>{String.raw`3 + 4 = 7`}</M>: independent
            delays partly cancel, one running long while the other runs short. A lookup that slowed down exactly when
            the model did would push it to 7. That is the case of perfect correlation, where standard deviations do
            add.</>}
          trap={<>Adding standard deviations: <M>{String.raw`3 + 4 = 7`}</M> gives{" "}
            <M>{String.raw`1 - \Phi(10/7) = 0.0766`}</M>, more than three times the real timeout rate.</>}
        />

        <Worked
          n={4}
          verify="0.8162, 3.65, 0.9745"
          title="An alert line for daily accuracy"
          technique="a threshold set as a normal quantile, μ + σΦ⁻¹(u); then independent days multiply"
          given={<>The model is 0.84293 accurate, and each day it sees 1,000 independent cases. You want an alert that
            fires when the day&rsquo;s accuracy drops below a line a healthy model falls under on only 1% of days. Where
            is the line? On average, how many false alarms does a healthy model raise in a 365-day year, and how likely
            is at least one?</>}
          read={<>A quantile of the day&rsquo;s accuracy, then a count over independent days.</>}
          plan={<>The day&rsquo;s accuracy is approximately normal with mean 0.84293 and standard deviation{" "}
            <M>{String.raw`\sqrt{p(1-p)/1000}`}</M>. The line is its 1% quantile. Each healthy day is then an
            independent 1% chance.</>}
          parts={[
            {
              title: <>The line</>,
              steps: [
                { do: <>One day’s accuracy varies around 0.84293, with the standard error</>, math: r`\sqrt{\frac{0.84293 \cdot 0.15707}{1000}} = 0.011506` },
                { do: <>The lowest 1% lie more than 2.3263 standard errors below the mean.</>, math: r`0.84293 - 2.3263 \cdot 0.011506 = 0.8162` },
              ],
              so: <>0.8162</>,
            },
            {
              title: <>False alarms in a year</>,
              steps: [
                { do: <>Every healthy day has a chance of 1% to fall below the line.</>, math: r`365 \cdot 0.01 = 3.65` },
              ],
              so: <>About 3.65</>,
            },
            {
              title: <>At least one</>,
              steps: [
                { do: <>The opposite is a year without any: 365 quiet days in a row.</>, math: r`0.99^{365} = 0.0255` },
                { do: <>Take that away from 1.</>, math: r`1 - 0.0255 = 0.9745` },
              ],
              so: <>0.9745</>,
            },
          ]}
          answer={<>Alert when the day&rsquo;s accuracy falls below 0.8162. A healthy model raises about 3.65 false alarms
            a year, and at least one with probability 0.9745.</>}
          check={<>On whole counts the line is 816 right out of 1,000. The exact binomial puts &ldquo;816 or
            fewer&rdquo; at 1.20% of healthy days and &ldquo;815 or fewer&rdquo; at 0.96%, so the normal places the line
            to within one case. At this size one case is a fifth of a percentage point of false alarms.</>}
          trap={<>Thinking a 1% false-alarm rate makes false alarms rare. Checked every day, a 1% line fires about once
            every three and a half months, and a whole year without one is a 2.5% event. The page on many comparisons
            is this problem in general.</>}
        />

        <Practice
          problems={NORMAL_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Standardise with <M>{String.raw`z = (x - \mu)/\sigma`}</M>, read{" "}
            <M>{String.raw`\Phi`}</M> from the table or a calculator, and use{" "}
            <M>{String.raw`\Phi(-z) = 1 - \Phi(z)`}</M> freely. The third band has progressive hints: take the first
            early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Two quantiles pin down a normal.</strong> Every quantile is{" "}
            <M>{String.raw`\mu + \sigma\,\Phi^{-1}(u)`}</M>, a straight line in <M>{String.raw`\Phi^{-1}(u)`}</M>, so any two
            give two equations for <M>{String.raw`\mu`}</M> and <M>{String.raw`\sigma`}</M>.
          </li>
          <li>
            <strong>A worst case for <M>{String.raw`p(1-p)`}</M>.</strong> The parabola peaks at{" "}
            <M>{String.raw`\tfrac14`}</M> when <M>{String.raw`p = \tfrac12`}</M>; on a range that excludes{" "}
            <M>{String.raw`\tfrac12`}</M>, its largest value is at the end nearest <M>{String.raw`\tfrac12`}</M>.
          </li>
          <li>
            <strong>The best of <M>n</M> has CDF <M>{String.raw`\Phi^n`}</M>.</strong> The last page&rsquo;s rule for the
            maximum, now with <M>{String.raw`\Phi`}</M>; it is the arithmetic of the winner&rsquo;s curse.
          </li>
          <li>
            <strong>Shift, then standardise.</strong> An effect moves the whole curve while the cutoffs stay where they
            were, so each tail of the cutoff region is standardised against the shifted mean.
          </li>
        </ul>

        <Proof title="why φ is a density, why standardising works, and why normal sums stay normal">
          <p>
            <strong>The area is 1.</strong> Let <M>{String.raw`I = \int_{-\infty}^{\infty} e^{-x^2/2}\,dx`}</M>. Square it
            and write the product as one integral over the plane, then switch to polar coordinates, where{" "}
            <M>{String.raw`x^2 + y^2 = r^2`}</M> and <M>{String.raw`dx\,dy = r\,dr\,d\theta`}</M>:
          </p>
          <MathBlock>{String.raw`I^2 = \iint e^{-(x^2+y^2)/2}\,dx\,dy = \int_0^{2\pi}\!\!\int_0^\infty e^{-r^2/2}\,r\,dr\,d\theta = 2\pi \Big[-e^{-r^2/2}\Big]_0^\infty = 2\pi.`}</MathBlock>
          <p>
            So <M>{String.raw`I = \sqrt{2\pi}`}</M>, and <M>{String.raw`\varphi = e^{-z^2/2}/\sqrt{2\pi}`}</M> has total area
            1. That is the whole reason for the <M>{String.raw`\sqrt{2\pi}`}</M>.
          </p>
          <p>
            <strong>Mean 0, variance 1.</strong> <M>{String.raw`z\,\varphi(z)`}</M> is odd and its tails vanish, so the
            mean is 0. For the variance, note <M>{String.raw`\varphi'(z) = -z\,\varphi(z)`}</M> and integrate by parts:
          </p>
          <MathBlock>{String.raw`\int z^2\varphi(z)\,dz = \int z\,\big(-\varphi'(z)\big)\,dz = \Big[-z\,\varphi(z)\Big]_{-\infty}^{\infty} + \int \varphi(z)\,dz = 0 + 1.`}</MathBlock>
          <p>
            <strong>Standardising.</strong> If <M>X</M> has density{" "}
            <M>{String.raw`\varphi\big((x-\mu)/\sigma\big)/\sigma`}</M>, then for <M>{String.raw`Z = (X - \mu)/\sigma`}</M>,{" "}
            <M>{String.raw`P(Z \le z) = P(X \le \mu + \sigma z)`}</M>. Differentiating in <M>z</M> gives the density{" "}
            <M>{String.raw`\sigma \cdot \varphi(z)/\sigma = \varphi(z)`}</M>, so <M>Z</M> is standard normal. And{" "}
            <M>{String.raw`x \mapsto \mu + \sigma x`}</M> is increasing, so, as the last page showed, it carries the{" "}
            <M>u</M>-quantile to the <M>u</M>-quantile: <M>{String.raw`Q_X(u) = \mu + \sigma\,\Phi^{-1}(u)`}</M>. Symmetry,{" "}
            <M>{String.raw`\varphi(-z) = \varphi(z)`}</M>, makes the area left of <M>{String.raw`-z`}</M> equal the area
            right of <M>z</M>: <M>{String.raw`\Phi(-z) = 1 - \Phi(z)`}</M>.
          </p>
          <p>
            <strong>Sums of independent normals.</strong> Complete the square,{" "}
            <M>{String.raw`tz - z^2/2 = t^2/2 - (z - t)^2/2`}</M>, to find the{" "}
            <Link href="/learn/math-foundations/mgf" style={link}>moment generating function</Link>:
          </p>
          <MathBlock>{String.raw`\mathbb E\big[e^{tZ}\big] = e^{t^2/2}\int \varphi(z - t)\,dz = e^{t^2/2}, \qquad \mathbb E\big[e^{t(\mu + \sigma Z)}\big] = e^{\mu t + \sigma^2 t^2/2}.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            For independent <M>X</M> and <M>Y</M> the expectation of a product is the product of expectations, so the
            sum&rsquo;s function is <M>{String.raw`e^{(\mu_1 + \mu_2)t + (\sigma_1^2 + \sigma_2^2)t^2/2}`}</M>, which is
            the function of <M>{String.raw`N(\mu_1 + \mu_2,\ \sigma_1^2 + \sigma_2^2)`}</M>. A moment generating
            function that is finite near 0 determines its distribution, so the sum is that normal: means add,
            variances add, and the shape stays normal.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Square a standard normal and you no longer have a normal: <M>{String.raw`Z^2`}</M> is never negative and has
            a long right tail. Add up <M>k</M> independent ones and you get the chi-squared distribution with <M>k</M>{" "}
            degrees of freedom, the{" "}
            <Link href="/learn/statistical-inference/the-chi-squared-distribution" style={link}>next page</Link>. It is the distribution of a sample variance, and so the reason the{" "}
            <M>{String.raw`\sigma`}</M> in every z-score above can be estimated at all.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The CDF and its inverse", href: "/learn/statistical-inference/the-cdf" },
            { label: "Every score is a sample", href: "/learn/statistical-inference" },
            { label: "The Gaussian, up close", href: "/learn/math-foundations/gaussian" },
            { label: "The law of large numbers & the CLT", href: "/learn/math-foundations/lln-and-clt" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Hypothesis tests and p-values", href: "/learn/linear-regression/hypothesis-tests-and-p-values" },
            { label: "Confidence intervals", href: "/learn/linear-regression/confidence-intervals" },
            { label: "Significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
            { label: "Scaling and transforms", href: "/learn/data-workflow/scaling-and-transforms" },
            { label: "Drift and monitoring", href: "/learn/data-workflow/drift-and-monitoring" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/the-cdf", label: "The CDF and its inverse" }}
          next={{ href: "/learn/statistical-inference/the-chi-squared-distribution", label: "The chi-squared distribution" }}
        />
      </div>
    </article>
  );
}

const codeScore = `from math import erf, sqrt, lgamma, exp

def Phi(z):                                 # the standard normal CDF, through the error function
    return 0.5 * (1 + erf(z / sqrt(2)))

# K, the number right on a test set of 500, has a mean and a standard deviation you can write down.
p = right.mean()
mu = 500 * p
sd = sqrt(500 * p * (1 - p) * (N - 500) / (N - 1))   # the last factor, 0.995: no case is drawn twice

# The exact CDF, counted as on the last page.
def log_choose(n, k):
    return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1)

n_right = int(right.sum())
F = np.cumsum([exp(log_choose(n_right, k) + log_choose(N - n_right, 500 - k) - log_choose(N, 500))
               for k in range(501)])

print(f"K on 500 cases: mean {mu:.3f}, sd {sd:.3f}")
print()
print("   k        z   exact F(k)   Phi(z)   Phi at k + 1/2")
for k in (400, 405, 408, 412, 420, 429, 437):
    z = (k - mu) / sd
    print(f"{k:>4}   {z:>+6.3f}   {F[k]:>10.4f}   {Phi(z):.4f}   {Phi((k + 0.5 - mu) / sd):>14.4f}")
print()
lo, hi = mu - 1.96 * sd, mu + 1.96 * sd
a, b = int(np.ceil(lo)), int(np.floor(hi))
print(f"mean -/+ 1.96 sd: {lo:.2f} to {hi:.2f};  exact share of test sets from {a} to {b}: {F[b] - F[a - 1]:.4f}")`;

const codeScoreLib = `from scipy import stats

dist = stats.hypergeom(N, int(right.sum()), 500)    # K exactly, as on the last page
mu, sd = dist.mean(), dist.std()

print(f"K on 500 cases: mean {mu:.3f}, sd {sd:.3f}")
print()
print("   k        z   exact F(k)   Phi(z)   Phi at k + 1/2")
for k in (400, 405, 408, 412, 420, 429, 437):
    z = (k - mu) / sd
    print(f"{k:>4}   {z:>+6.3f}   {dist.cdf(k):>10.4f}   {stats.norm.cdf(z):.4f}   {stats.norm.cdf((k + 0.5 - mu) / sd):>14.4f}")
print()
lo, hi = mu - 1.96 * sd, mu + 1.96 * sd
a, b = int(np.ceil(lo)), int(np.floor(hi))
print(f"mean -/+ 1.96 sd: {lo:.2f} to {hi:.2f};  exact share of test sets from {a} to {b}: {dist.cdf(b) - dist.cdf(a - 1):.4f}")`;

const outScore = `K on 500 cases: mean 421.465, sd 8.116

   k        z   exact F(k)   Phi(z)   Phi at k + 1/2
 400   -2.645       0.0060   0.0041           0.0049
 405   -2.029       0.0267   0.0212           0.0246
 408   -1.659       0.0573   0.0486           0.0551
 412   -1.166       0.1352   0.1218           0.1347
 420   -0.181       0.4472   0.4284           0.4527
 429   +0.928       0.8389   0.8234           0.8389
 437   +1.914       0.9784   0.9722           0.9759

mean -/+ 1.96 sd: 405.56 to 437.37;  exact share of test sets from 406 to 437: 0.9516`;

const codeCrit = `from math import erf, sqrt

def Phi(z):
    return 0.5 * (1 + erf(z / sqrt(2)))

def Phi_inv(u, lo=-10.0, hi=10.0):          # Phi only rises: keep the half of the bracket that holds u
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if Phi(mid) < u else (lo, mid)
    return (lo + hi) / 2

for u in (0.9, 0.95, 0.975, 0.99, 0.995):
    print(f"Phi^-1({u}) = {Phi_inv(u):.4f}   leaves {1 - u:.3f} above it")
print()
for k in (1, 2, 3):
    print(f"P(|Z| <= {k}) = Phi({k}) - Phi(-{k}) = {Phi(k) - Phi(-k):.4f}")`;

const codeCritLib = `from scipy.stats import norm

for u in (0.9, 0.95, 0.975, 0.99, 0.995):
    print(f"Phi^-1({u}) = {norm.ppf(u):.4f}   leaves {1 - u:.3f} above it")
print()
for k in (1, 2, 3):
    print(f"P(|Z| <= {k}) = Phi({k}) - Phi(-{k}) = {norm.cdf(k) - norm.cdf(-k):.4f}")`;

const outCrit = `Phi^-1(0.9) = 1.2816   leaves 0.100 above it
Phi^-1(0.95) = 1.6449   leaves 0.050 above it
Phi^-1(0.975) = 1.9600   leaves 0.025 above it
Phi^-1(0.99) = 2.3263   leaves 0.010 above it
Phi^-1(0.995) = 2.5758   leaves 0.005 above it

P(|Z| <= 1) = Phi(1) - Phi(-1) = 0.6827
P(|Z| <= 2) = Phi(2) - Phi(-2) = 0.9545
P(|Z| <= 3) = Phi(3) - Phi(-3) = 0.9973`;

const codeClt = `loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
mu, sigma = loss.mean(), loss.std()            # one case's loss, across the whole world
print(f"one case's loss: mean {mu:.4f}, sd {sigma:.4f}")
print()

rng = np.random.default_rng(8)
print("    n   below -1.96 SE   above +1.96 SE   the normal's 95% range   the simulated middle 95%")
for n in (5, 30, 100, 500, 2000):
    # 20,000 test sets of n cases, each case drawn independently, in chunks of 1,000
    means = np.concatenate([loss[rng.integers(0, N, (1000, n))].mean(axis=1) for _ in range(20)])
    se = sigma / np.sqrt(n)
    lo, hi = mu - 1.96 * se, mu + 1.96 * se
    q_lo, q_hi = np.quantile(means, [0.025, 0.975])
    print(f"{n:>5}   {np.mean(means < lo):>14.4f}   {np.mean(means > hi):>14.4f}   "
          f"{lo:>9.3f} to {hi:.3f}   {q_lo:>12.3f} to {q_hi:.3f}")`;

const outClt = `one case's loss: mean 0.4033, sd 0.6504

    n   below -1.96 SE   above +1.96 SE   the normal's 95% range   the simulated middle 95%
    5           0.0000           0.0513      -0.167 to 0.973          0.080 to 1.178
   30           0.0031           0.0396       0.171 to 0.636          0.214 to 0.671
  100           0.0130           0.0362       0.276 to 0.531          0.290 to 0.543
  500           0.0194           0.0289       0.346 to 0.460          0.349 to 0.462
 2000           0.0225           0.0280       0.375 to 0.432          0.375 to 0.432`;

const codeScaler = `from sklearn.preprocessing import StandardScaler

scaler = StandardScaler().fit(X_train)         # each feature's mean and sd, from the training rows
Z = scaler.transform(X_world)                  # z = (x - mean) / sd, column by column
print("share of the world beyond 1.96 sd, feature by feature:")
print(np.round(np.mean(np.abs(Z) > 1.96, axis=0), 3))
print()

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
z = (loss - loss.mean()) / loss.std()
print(f"the losses as z-scores: above +1.96 {np.mean(z > 1.96):.4f}   below -1.96 {np.mean(z < -1.96):.4f}")
print(f"lowest z {z.min():.2f};   beyond 3 sd {np.mean(np.abs(z) > 3):.4f}, where a normal has 0.0027")`;

const outScaler = `share of the world beyond 1.96 sd, feature by feature:
[0.044 0.062 0.049 0.051 0.058 0.051 0.054 0.053 0.051 0.05 ]

the losses as z-scores: above +1.96 0.0455   below -1.96 0.0000
lowest z -0.62;   beyond 3 sd 0.0252, where a normal has 0.0027`;
