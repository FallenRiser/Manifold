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
import McNemarLab from "@/components/labs/McNemarLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { MCNEMAR_PROBLEMS } from "@/content/inference/mcnemar";

const r = String.raw;
export const metadata = {
  title: "Two models, one test set — Manifold",
  description:
    "Comparing two classifiers scored on the same test cases with McNemar's test, which uses only the cases where exactly one model is right. On a world with known truth: your 500 cases give p = 0.018 where the usual unpaired test gives 0.099; the challenger's real 1.36-point lead needs 4,252 shared cases for 80% power against 21,575 separate ones; the unpaired test on shared cases raises a false alarm 0.2% of the time instead of 5%; and when to use the exact test. Four worked examples, then thirteen problems with complete solutions.",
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

export default function McNemarPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Two models, one test set</>}
        intro={<>The usual way to compare two classifiers is to score both on the same test set. That makes the two
          accuracies far from independent, and the two-proportion test from the z-tests page, which assumes they are
          independent, then gives the wrong answer. McNemar&rsquo;s test uses only the cases where the models disagree. On
          your 500 cases it finds the challenger&rsquo;s lead where the unpaired test does not, and on the world it needs a
          fifth of the cases that scoring each model on cases of its own would need.</>}
      />

      <div className="lesson">
        <h2>Only the disagreements count</h2>
        <p>
          Sort your 500 cases by both models&rsquo; verdicts and you get a 2 &times; 2 table. The{" "}
          <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>chi-squared page</Link> tested this
          table for independence in its fourth worked example and found that the errors are strongly related: a case one
          model finds hard, the other usually does too. That test cannot say which model is better, because it treats the
          two off-diagonal counts alike. Comparing accuracies needs a different question about the same table.
        </p>
        <p>
          A case where both models are right adds one to each model&rsquo;s count of correct answers; a case where both
          are wrong adds to neither. Either way the two counts move together and the gap stays where it was. The gap is made entirely by the cases where exactly
          one model is right: if the model alone is right on <M>b</M> cases and the challenger alone on <M>c</M>, the
          challenger&rsquo;s lead is <M>{String.raw`(c - b)/n`}</M>. If the two models were equally good, each such
          disagreement would be equally likely to go either way.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>McNemar&rsquo;s test.</strong> Two models are scored on the same <M>n</M> cases; the model alone is right
            on <M>b</M>, the challenger alone on <M>c</M>, and <M>{String.raw`m = b + c`}</M>. If the two are equally
            accurate, then given <M>m</M>,
          </p>
          <MathBlock>{String.raw`c \sim \text{Binomial}\big(m, \tfrac12\big), \qquad p = \min\Big(1,\ 2\,P\big(X \le \min(b, c)\big)\Big).`}</MathBlock>
          <p>For larger <M>m</M> the same test is a chi-squared on 1 degree of freedom, with or without a continuity correction:</p>
          <MathBlock>{String.raw`X^2 = \frac{(c - b)^2}{b + c}, \qquad X^2_{\text{corr}} = \frac{(|c - b| - 1)^2}{b + c}.`}</MathBlock>
          <p>
            The lead <M>{String.raw`\hat\delta = (c - b)/n`}</M> has standard error{" "}
            <M>{String.raw`\sqrt{b + c - (c - b)^2/n}\,/\,n`}</M>, which gives its confidence interval.
          </p>
        </div>

        <p>
          The cases where the models agree, often the large majority, never enter. What they carry is already in{" "}
          <M>m</M>: the fewer the disagreements, the less a lead of a given size could be luck. And sharing the cases is
          not a flaw to be corrected. It is what makes the comparison sharp, as long as the test knows the cases are
          shared.
        </p>

        <h2>Your test set, both ways</h2>
        <p>
          On your 500 cases the model scores 0.824 and the challenger 0.862. The two-proportion z-test from the{" "}
          <Link href="/learn/statistical-inference/z-tests" style={link}>z-tests page</Link> was built for two samples of
          separate cases, and applied here it gives p = 0.099. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>The unpaired two-proportion test on your 500 cases says p = 0.099. McNemar&rsquo;s test uses the same
            cases, but only the 59 where exactly one model is right. What p-value does it give?</>}
          options={["About 0.4: it throws away most of the data", "About 0.1: the same", "About 0.02", "Below 0.001"]}
          nudge="Locked in. The cell's middle block answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · from scratch, then with a library">{`${outOne}\n\n${outOneLib}`}</CodeOutput>

        <p>
          McNemar&rsquo;s test gives p = 0.018 by the exact binomial and 0.013 by the chi-squared curve; the unpaired test,
          on the same cases, gives 0.099. Throwing away the 441 cases where the models agree did not cost information,
          because they carried none about the gap, and judging the 59 that remain against the right spread turned p = 0.099
          into p = 0.018. The intervals tell the same story: the paired one runs from 0.8 to 6.8 points and
          excludes zero, the unpaired one is half as wide again and includes it. And each model&rsquo;s own interval
          overlaps the other&rsquo;s by a wide margin, which is often read as &ldquo;no difference&rdquo;. Overlapping
          intervals for two scores say nothing about the gap between them when the scores share their cases.
        </p>
        <p>
          The verdict is right: the challenger really is better in the world. The size is not. Your test set puts the
          lead at 3.8 points against a true 1.36, and the{" "}
          <Link href="/learn/statistical-inference/power-and-sample-size" style={link}>power page</Link> showed why a
          significant result from a weak test does that. McNemar&rsquo;s test on 500 cases finds this lead only about 13% of
          the time, so the test sets on which it does find it are the ones where chance stretched the lead.
        </p>

        <h2>Why the unpaired test is the wrong one</h2>
        <p>
          The unpaired test takes the variance of the gap to be the sum of the two accuracies&rsquo; variances,{" "}
          <M>{String.raw`(p_Aq_A + p_Bq_B)/n`}</M>. That holds for separate cases. On shared cases the two verdicts are
          correlated, and the variance of a difference subtracts twice the covariance. In the world the two models&rsquo;
          right-or-wrong verdicts have correlation 0.61, and the variance of the lead per case drops from 0.2553 to
          0.1005. The unpaired test still divides by the larger figure, so it sees a lead 1.59 times smaller than it
          is. The cell draws fresh test sets from the world to measure what that costs, and from a second world in which
          the lead is removed by swapping the two verdicts of every case on a coin flip: the same agreements and the same
          disagreement rate, but equal accuracies, so every rejection there is a false alarm.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} />
        <CodeOutput>{outTwo}</CodeOutput>

        <p>
          With no gap, McNemar&rsquo;s test raises a false alarm 3&ndash;5% of the time, never more than the 5% it
          promises. The unpaired test on shared cases raises one about 0.2% of the time: it is so cautious that it hardly
          ever rejects anything, and that caution is paid for in power. On 2,000 shared cases McNemar finds the real lead
          46% of the time, the unpaired test 11%. For 80% power McNemar needs 4,252 cases; the unpaired test on the same
          cases needs 8,509, twice as many. Scoring each model on its own half of the
          cases, as an A/B test does, needs 21,575: five times as many as McNemar, a factor of 2 because each model sees
          only half the cases and a factor of 2.54 because the correlation that shared cases cancel is not there to
          cancel.
        </p>

        <h2>Exact, chi-squared, or corrected?</h2>
        <p>
          The binomial version is exact; the chi-squared version is its normal approximation, and the continuity
          correction shifts it half a step towards the exact answer. With hundreds of disagreements they agree. With a
          handful they can give different verdicts, and the question is what each does to the real chance of a false
          alarm. That can be computed exactly: given <M>m</M> disagreements and no gap, every split has a known binomial
          probability.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeThree} />
        <CodeOutput>{outThree}</CodeOutput>

        <p>
          The exact test never rejects more than 5% of the time with no gap, and with few disagreements it rejects far
          less: 2.1% at 10, 1.2% at 11, because the binomial moves in whole steps and the test may not round in its own
          favour. Averaged over 1 to 200 disagreements its level is 3.7%. The uncorrected chi-squared test averages 4.9%,
          closer to the promise, but passes it at some <M>m</M>: 6.5% at 11 and 50, and 12.5% at 4, where it rejects a
          4&ndash;0 split that happens one time in eight. The mid-p value, which counts only half the probability of the
          split that was seen, behaves the same way. The corrected test stays below 5% like the exact one and makes the
          same decisions at every <M>m</M> in the table. A common rule is to use the exact test when there are fewer than
          about 25 disagreements. With modern software the exact test costs nothing at any size,
          and it is what statsmodels gives with <code>exact=True</code>.
        </p>
        <p>
          The price of exactness is power. In the world the challenger is the one right on 56.8% of the disagreements, a
          lead that 100 disagreements catch 23% of the time with the exact test and 29% with the uncorrected one. That
          extra power is bought with a level that is not quite 5%. On a real comparison the difference matters only when
          the p-value sits near the cut-off, and then the honest report gives both.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Draw 1,000 test sets of 500 cases. Each is a point placed by its two disagreement counts; the dashed
            diagonal is equal accuracy and the shaded staircase is where McNemar&rsquo;s exact test rejects. The cloud
            sits above the diagonal, because the challenger is better, but mostly outside the shading. Ringed points are
            the few the unpaired test also rejects. Move to 5,000 cases and watch the cloud leave the diagonal behind.
            Then switch to the no-gap world: the cloud centres on the diagonal, McNemar rejects about 4%, the unpaired
            test almost none.</>}
          insight={<>Over 20,000 test sets at each size, McNemar finds the real lead 13% of the time on 500 shared cases,
            46% on 2,000 and 85% on 5,000. The unpaired test on the same cases manages 1.5%, 11% and 46%, and scoring each
            model on half the cases 7%, 14% and 28%. With no gap, McNemar rejects 2&ndash;5% of the time (the exact test is
            cautious with few disagreements), the separate-cases test 5%, and the unpaired test on shared cases about
            0.2%, at every size.</>}
        >
          <McNemarLab />
        </LabFrame>

        <Callout color={MINT} title="McNemar, Edwards and Dietterich">
          <p style={{ marginBottom: 0 }}>
            Quinn McNemar, a psychologist at Stanford, published the test in 1947 for percentages measured twice on the
            same people, such as the share answering yes to a question before and after some event. The two percentages
            are correlated because the people are the same, and he showed that only the people whose answer changed bear
            on whether the percentage moved. A year later Allen Edwards proposed the continuity correction. Fifty years on, Thomas
            Dietterich compared tests for deciding whether one learning algorithm beats another, in a 1998 paper that
            became the standard reference; on a single test set he recommended McNemar&rsquo;s test, which kept its false
            alarms near the promised rate where several popular alternatives did not. The same paper&rsquo;s advice for
            comparing algorithms across cross-validation folds is the next page.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="6.119, 0.0134, 5.492, 1.652"
          title="Is the challenger better on your test set?"
          technique="cases where the models agree cancel; test the disagreements alone"
          given={<>On your 500 cases both models are right on 392, only the model on 20, only the challenger on 39, and
            neither on 49. Run McNemar&rsquo;s chi-squared test without and with the correction, then the unpaired
            two-proportion z-test on the two accuracies, 412/500 and 431/500.</>}
          read={<>The same cases scored twice: a paired comparison. The 392 and the 49 add to both scores and drop
            out.</>}
          plan={<><M>{String.raw`X^2 = (c - b)^2/(b + c)`}</M> and its p-value from <M>{String.raw`\sqrt{X^2}`}</M> on the
            normal scale; then the pooled z-test for contrast.</>}
          parts={[
            {
              title: <>McNemar’s test</>,
              steps: [
                { do: <>Only the cases count on which exactly one model is right: 20 for the model, and 39 for the challenger. If neither were better, they’d split evenly.</>, math: r`X^2 = \frac{(39 - 20)^2}{39 + 20} = \frac{361}{59} = 6.119` },
                { do: <>With 1 degree of freedom, its root is a z-score.</>, math: r`z = \sqrt{6.119} = 2.474, \qquad p = 2\,\Phi(-2.474) = 0.0134` },
              ],
              so: <>6.119, with p = 0.0134. The challenger is better.</>,
            },
            {
              title: <>With the correction</>,
              steps: [
                { do: <>Make the difference smaller by 1 before you square it.</>, math: r`X^2 = \frac{(19 - 1)^2}{59} = \frac{324}{59} = 5.492` },
              ],
              so: <>5.492, with p = 0.019</>,
            },
            {
              title: <>The unpaired test</>,
              steps: [
                { do: <>It only sees the two accuracies.</>, math: r`\frac{412}{500} = 0.824, \qquad \frac{431}{500} = 0.862` },
                { do: <>The common rate is <M>{r`\tfrac{843}{1000} = 0.843`}</M>. So the standard error of the difference is</>, math: r`\sqrt{0.843 \cdot 0.157 \cdot \left(\frac{1}{500} + \frac{1}{500}\right)} = 0.02301` },
                { do: <>Divide the gap by it.</>, math: r`z = \frac{0.862 - 0.824}{0.02301} = 1.652` },
              ],
              so: <>1.652, with p = 0.099. It misses the difference, because it ignores that the cases are the same.</>,
            },
          ]}
          answer={<>McNemar: <M>{String.raw`X^2 = 6.119`}</M>, p = 0.0134; corrected 5.492, p = 0.019. The unpaired test:
            z = 1.652, p = 0.099.</>}
          check={<>The cell prints the same three numbers and the exact binomial p-value, 0.0183, between the two
            chi-squared versions.</>}
          trap={<>Reading the unpaired test&rsquo;s p = 0.099 as a verdict on these models. Its assumption, two
            independent samples, is false here, and it errs on the side of seeing nothing.</>}
        />

        <Worked
          n={2}
          verify="0.01527, 0.0081, 0.0679, 0.02298"
          title="An interval for the lead, and two overlapping intervals"
          technique="the variance of a difference subtracts twice the covariance; on shared cases that is ψ − δ²"
          given={<>With the same table, find the 95% interval for the challenger&rsquo;s lead using the paired standard
            error, then the standard error an unpaired analysis would use. The two models&rsquo; own 95% intervals are
            (0.791, 0.857) and (0.832, 0.892).</>}
          read={<>The lead is <M>{String.raw`(c - b)/n`}</M>. Per case, the difference of two right-or-wrong verdicts is
            &plusmn;1 on a disagreement and 0 otherwise.</>}
          plan={<><M>{String.raw`\text{SE} = \sqrt{b + c - (c - b)^2/n}\,/\,n`}</M>; the unpaired one is{" "}
            <M>{String.raw`\sqrt{\hat p_A\hat q_A/n + \hat p_B\hat q_B/n}`}</M>.</>}
          parts={[
            {
              title: <>The interval</>,
              steps: [
                { do: <>The lead is</>, math: r`\frac{39 - 20}{500} = 0.038` },
                { do: <>Its paired standard error uses only the disagreements.</>, math: r`\text{SE} = \frac{\sqrt{59 - \frac{19^2}{500}}}{500} = \frac{\sqrt{58.278}}{500} = \frac{7.634}{500} = 0.01527` },
                { do: <>Multiply by 1.96.</>, math: r`1.96 \cdot 0.01527 = 0.0299` },
                { do: <>Take it away, and add it.</>, math: r`0.038 - 0.0299 = 0.0081, \qquad 0.038 + 0.0299 = 0.0679` },
              ],
              so: <>From 0.0081 to 0.0679. 0 isn’t in it.</>,
            },
            {
              title: <>The unpaired standard error</>,
              steps: [
                { do: <>It adds up the variances of both accuracies.</>, math: r`\sqrt{\frac{0.824 \cdot 0.176 + 0.862 \cdot 0.138}{500}} = 0.02298` },
              ],
              so: <>0.02298, half as large again. With it, the interval would include 0.</>,
            },
          ]}
          answer={<>Paired standard error 0.01527 and interval (0.0081, 0.0679); the unpaired standard error is 0.02298.</>}
          check={<>The two variances differ by twice the sample covariance of the verdicts:{" "}
            <M>{String.raw`0.02298^2 - 0.01527^2 = 0.000295`}</M>, and{" "}
            <M>{String.raw`2(392/500 - 0.824 \times 0.862)/500 = 0.000295`}</M>.</>}
          trap={<>Concluding &ldquo;no difference&rdquo; because the two models&rsquo; own intervals overlap. The lower end
            of one sits below the upper end of the other, yet the lead is significant: each interval carries all the
            case-to-case noise that the comparison cancels.</>}
        />

        <Worked
          n={3}
          verify="4252, 5.07"
          title="How many shared cases for the challenger's lead?"
          technique="the power formula with the no-gap spread √ψ for the cut-off and √(ψ − δ²) for the curve"
          given={<>In the world the two models disagree on 10.069% of cases and the challenger leads by 1.363 points. How
            many shared test cases give McNemar&rsquo;s test 80% power at 0.05? The power page found that separate cases
            need 21,570 in all. How many times fewer is that?</>}
          read={<>The lead per case has mean <M>{String.raw`\delta`}</M> and variance{" "}
            <M>{String.raw`\psi - \delta^2`}</M>; with no gap its variance is <M>{String.raw`\psi`}</M>.</>}
          plan={<><M>{String.raw`n = (z_{\alpha/2}\sqrt\psi + z_\beta\sqrt{\psi - \delta^2})^2/\delta^2`}</M>, the power
            page&rsquo;s two-spread formula.</>}
          parts={[
            {
              title: <>Shared cases</>,
              steps: [
                { do: <>The formula needs the spread of a single case’s difference, once without a lead and once with it.</>, math: r`\sqrt{0.10069} = 0.31732, \qquad \sqrt{0.10069 - 0.01363^2} = 0.31702` },
                { do: <>Put them in, with 1.96 for the 5% and 0.8416 for the 80%.</>, math: r`1.96 \cdot 0.31732 + 0.8416 \cdot 0.31702 = 0.88875` },
                { do: <>Square it, and divide by the squared lead.</>, math: r`n = \frac{0.88875^2}{0.01363^2} = 4251.7 \;\to\; 4252` },
              ],
              so: <>4,252 cases</>,
            },
            {
              title: <>How many times fewer?</>,
              steps: [
                { do: <>Divide.</>, math: r`\frac{21\,570}{4252} = 5.07` },
              ],
              so: <>About 5 times fewer</>,
            },
          ]}
          answer={<>4,252 shared cases, about 5.07 times fewer than separate cases need.</>}
          check={<>The cell&rsquo;s formula gives 4,252, and its 4,000 test sets of 5,000 shared cases reject 84.8% of the
            time.</>}
          trap={<>Planning from the two accuracies alone. They fix the lead but not the disagreement rate, and the cases
            needed swing fifteenfold across what the accuracies allow (problem 12).</>}
        />

        <Worked
          n={4}
          verify="0.0654, 0.0386, 4.455, 0.0348"
          title="A slice with eleven disagreements"
          technique="with few disagreements the binomial is lumpy: count the splits exactly"
          given={<>95 of your cases lie in the top fifth of feature 9, one of the world&rsquo;s two pure-noise features. On
            them the model alone is right on 2 and the challenger alone on 9. Find the exact p-value, the mid-p value, and
            the uncorrected chi-squared statistic with its p-value.</>}
          read={<>McNemar&rsquo;s test with <M>{String.raw`m = 11`}</M>; under no gap{" "}
            <M>{String.raw`c \sim \text{Binomial}(11, \tfrac12)`}</M>, and every split has probability{" "}
            <M>{String.raw`\binom{11}{k}/2048`}</M>.</>}
          plan={<>Sum the lower tail to 2 and double it; the mid-p value takes half the probability of the split
            seen.</>}
          parts={[
            {
              title: <>The exact p-value</>,
              steps: [
                { do: <>The models disagree on <M>{r`2 + 9 = 11`}</M> cases. If neither were better, each would go to either side like a fair coin. That’s <M>{r`2^{11} = 2048`}</M> equally likely ways.</> },
                { do: <>How many ways give 2 or fewer to one side?</>, math: r`\binom{11}{0} + \binom{11}{1} + \binom{11}{2} = 1 + 11 + 55 = 67` },
                { do: <>The other side could be the lucky one as well. So double it.</>, math: r`p = \frac{2 \cdot 67}{2048} = \frac{134}{2048} = 0.0654` },
              ],
              so: <>0.0654. Not significant.</>,
            },
            {
              title: <>The mid-p value</>,
              steps: [
                { do: <>Count the split you’ve seen, 2 to 9, only half.</>, math: r`p = \frac{2 \cdot (1 + 11 + 27.5)}{2048} = \frac{79}{2048} = 0.0386` },
              ],
              so: <>0.0386</>,
            },
            {
              title: <>The chi-squared statistic</>,
              steps: [
                { do: <>The usual formula, with 9 and 2.</>, math: r`X^2 = \frac{(9 - 2)^2}{9 + 2} = \frac{49}{11} = 4.455` },
              ],
              so: <>4.455, with p = 0.0348. With so few cases, trust the exact one.</>,
            },
          ]}
          answer={<>Exact p = 0.0654; mid-p 0.0386; <M>{String.raw`X^2 = 4.455`}</M>, p = 0.0348. Report the exact test:
            not significant.</>}
          check={<>With 11 disagreements the cell shows the exact test&rsquo;s real level is 1.2% and the uncorrected
            test&rsquo;s 6.5%: the chi-squared test rejects this split because, at <M>m</M> = 11, it rejects too
            often.</>}
          trap={<>Slicing a test set and reporting the slices where a test rejects. Feature 9 is noise, and with five
            fifths of each of ten features some slice will look significant by luck; that is the subject of the
            many-comparisons page.</>}
        />

        <Practice
          problems={MCNEMAR_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>b</M> is the number of cases only the first model gets right,{" "}
            <M>c</M> the number only the second gets right, and <M>{String.raw`m = b + c`}</M>. Tests are two-sided at
            0.05; the chi-squared 95% point on 1 degree of freedom is 3.8415, and <M>{String.raw`z_{0.025} = 1.96`}</M>,{" "}
            <M>{String.raw`z_{0.2} = 0.8416`}</M>, <M>{String.raw`z_{0.1} = 1.2816`}</M>. The third band has progressive
            hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>One statistic, three readings.</strong> McNemar&rsquo;s chi-squared is a standardised binomial, a
            paired z with the no-gap spread, and a chi-squared on one degree of freedom. Seeing that they are the same
            number explains when they agree and why the interval uses a slightly different spread.
          </li>
          <li>
            <strong>An integer statistic has a parity.</strong> <M>{String.raw`c - b = m - 2b`}</M> moves in steps of 2, so
            a threshold from a continuous formula has to be rounded to a value the statistic can reach.
          </li>
          <li>
            <strong>Fixed margins leave one free cell.</strong> Two accuracies fix the lead but not the overlap, and the
            range of the free cell bounds every quantity built on it, here the cases a test needs.
          </li>
          <li>
            <strong>Count every covariance.</strong> The variance of a difference subtracts twice the covariance; a test
            that leaves it out is wrong in a known direction, and its real level can be computed.
          </li>
        </ul>

        <Proof title="why the disagreements are binomial, why the lead has variance ψ − δ², and where the sample size comes from">
          <p>
            <strong>The conditional binomial.</strong> Each case falls into one of four cells with probabilities{" "}
            <M>{String.raw`p_{11}, p_{10}, p_{01}, p_{00}`}</M>, independently of the other cases. Equal accuracy means{" "}
            <M>{String.raw`p_{11} + p_{10} = p_{11} + p_{01}`}</M>, that is <M>{String.raw`p_{10} = p_{01}`}</M>. Given that
            a case is a disagreement, it is one where the challenger is right with probability{" "}
            <M>{String.raw`p_{01}/(p_{10} + p_{01})`}</M>, which is <M>{String.raw`\tfrac12`}</M> under equal accuracy. The
            disagreements are independent cases, so given their number <M>m</M>,
          </p>
          <MathBlock>{String.raw`c \mid m \;\sim\; \text{Binomial}\Big(m,\ \frac{p_{01}}{p_{10} + p_{01}}\Big) \;=\; \text{Binomial}\big(m, \tfrac12\big) \text{ if there is no gap.}`}</MathBlock>
          <p>
            The distribution does not involve <M>{String.raw`p_{11}`}</M> or <M>{String.raw`p_{00}`}</M> at all, so the test
            needs no estimate of them: that is why it is exact.
          </p>
          <p>
            <strong>The variance of the lead.</strong> Let <M>{String.raw`D_i`}</M> be the challenger&rsquo;s verdict minus
            the model&rsquo;s on case <M>i</M>: +1 with probability <M>{String.raw`p_{01}`}</M>, &minus;1 with probability{" "}
            <M>{String.raw`p_{10}`}</M>, 0 otherwise. Then
          </p>
          <MathBlock>{String.raw`\begin{gathered} E[D] = p_{01} - p_{10} = \delta, \qquad E[D^2] = p_{01} + p_{10} = \psi, \\ \text{Var}(D) = \psi - \delta^2, \qquad \hat\delta = \bar D, \quad \text{Var}(\hat\delta) = \frac{\psi - \delta^2}{n}. \end{gathered}`}</MathBlock>
          <p>
            Plugging in <M>{String.raw`\hat\psi = m/n`}</M> and <M>{String.raw`\hat\delta = (c - b)/n`}</M> gives the
            statement&rsquo;s standard error. Written the other way,{" "}
            <M>{String.raw`\text{Var}(D) = p_Aq_A + p_Bq_B - 2(p_{11} - p_Ap_B)`}</M>: the separate-cases variance minus
            twice the covariance of the two verdicts (problem 13). With no gap, <M>{String.raw`\text{Var}(D) = \psi`}</M>,
            and the z-statistic <M>{String.raw`\hat\delta/\sqrt{\hat\psi/n} = (c - b)/\sqrt{b + c}`}</M> is the square root
            of McNemar&rsquo;s <M>{String.raw`X^2`}</M>.
          </p>
          <p>
            <strong>The sample size.</strong> The test rejects when{" "}
            <M>{String.raw`|\hat\delta| \ge z_{\alpha/2}\sqrt{\psi/n}`}</M>, and under the gap{" "}
            <M>{String.raw`\hat\delta`}</M> is approximately normal with mean <M>{String.raw`\delta`}</M> and standard error{" "}
            <M>{String.raw`\sqrt{(\psi - \delta^2)/n}`}</M>. The power page&rsquo;s two-spread formula then gives
          </p>
          <MathBlock>{String.raw`n = \frac{\big(z_{\alpha/2}\sqrt{\psi} + z_\beta\sqrt{\psi - \delta^2}\big)^2}{\delta^2}.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Separate cases, half to each model, have per-case variance{" "}
            <M>{String.raw`2(p_Aq_A + p_Bq_B)`}</M> in place of <M>{String.raw`\psi - \delta^2`}</M>. When the lead is small
            the ratio of the two sample sizes is close to the ratio of these variances: in the world,{" "}
            <M>{String.raw`2 \times 0.25526/0.10050 = 5.08`}</M>, against the exact 5.07.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            McNemar&rsquo;s test compares two trained models on one fixed test set. It says nothing about whether the
            challenger&rsquo;s way of training would win again on other training data. That question is answered across
            cross-validation folds, where the folds share training cases and the usual t-test is too eager to reject: the
            next page.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Chi-squared tests", href: "/learn/statistical-inference/chi-squared-tests" },
            { label: "Power and sample size", href: "/learn/statistical-inference/power-and-sample-size" },
            { label: "t-tests", href: "/learn/statistical-inference/t-tests" },
            { label: "z-tests", href: "/learn/statistical-inference/z-tests" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/power-and-sample-size", label: "Power and sample size" }}
          next={{ href: "/learn/statistical-inference/comparing-across-folds", label: "Comparing across folds" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from scipy.stats import binom, chi2, norm

mine, theirs = right[test], right_c[test]                 # each model's verdict on each of your 500 cases
both, b = np.sum(mine & theirs), np.sum(mine & ~theirs)
c, neither = np.sum(~mine & theirs), np.sum(~mine & ~theirs)
n, m = test.size, b + c                                   # b, c: only the model right, only the challenger right
print(f"your {n} cases     challenger right   challenger wrong")
print(f"  model right   {both:>16} {b:>18}")
print(f"  model wrong   {c:>16} {neither:>18}")
kA, kB = both + b, both + c
print(f"accuracies {kA / n:.3f} and {kB / n:.3f}: a gap of {(c - b) / n * 100:.1f} points = ({c} - {b}) / {n}")

exact = min(1, 2 * binom.cdf(min(b, c), m, 0.5))         # under no gap, c ~ Binomial(m, 1/2)
mid = min(1, 2 * (binom.cdf(min(b, c) - 1, m, 0.5) + 0.5 * binom.pmf(min(b, c), m, 0.5)))
x2, x2c = (c - b) ** 2 / m, (abs(c - b) - 1) ** 2 / m
print(f"McNemar, on the {m} cases where exactly one model is right")
print(f"  exact binomial     p = {exact:.4f}   (mid-p {mid:.4f})")
print(f"  chi-squared        X2 = {x2:.3f}   p = {chi2.sf(x2, 1):.4f}")
print(f"  with correction    X2 = {x2c:.3f}   p = {chi2.sf(x2c, 1):.4f}")

q = (kA + kB) / (2 * n)                                   # the wrong test: as if the two scores were independent
zu = (kB - kA) / n / np.sqrt(q * (1 - q) * 2 / n)
print(f"unpaired two-proportion z-test on the same cases: z = {zu:.3f}, p = {2 * norm.sf(abs(zu)):.4f}")

gap = (c - b) / n
se_paired = np.sqrt(b + c - (c - b) ** 2 / n) / n
se_unpaired = np.sqrt(kA / n * (1 - kA / n) / n + kB / n * (1 - kB / n) / n)
print("95% intervals for the gap")
print(f"  paired     {gap:.4f} +/- {1.96 * se_paired:.4f} = ({gap - 1.96 * se_paired:+.4f}, {gap + 1.96 * se_paired:+.4f})")
print(f"  unpaired   {gap:.4f} +/- {1.96 * se_unpaired:.4f} = ({gap - 1.96 * se_unpaired:+.4f}, {gap + 1.96 * se_unpaired:+.4f})")
for name, k in (("model", kA), ("challenger", kB)):
    p, se = k / n, np.sqrt(k / n * (1 - k / n) / n)
    print(f"  the {name:<10} alone   ({p - 1.96 * se:.4f}, {p + 1.96 * se:.4f})")`;

const codeOneLib = `from statsmodels.stats.contingency_tables import mcnemar
from statsmodels.stats.proportion import proportions_ztest

mine, theirs = right[test], right_c[test]
table = np.array([[np.sum(mine & theirs), np.sum(mine & ~theirs)],
                  [np.sum(~mine & theirs), np.sum(~mine & ~theirs)]])   # rows: the model right / wrong
print("table (rows: model right, wrong; columns: challenger right, wrong)")
print(table)
for label, kw in (("exact binomial", dict(exact=True)),
                  ("chi-squared", dict(exact=False, correction=False)),
                  ("with correction", dict(exact=False, correction=True))):
    r = mcnemar(table, **kw)
    print(f"  McNemar, {label:<16} statistic {r.statistic:7.3f}   p = {r.pvalue:.4f}")
kA, kB = table[0].sum(), table[:, 0].sum()
zu, pu = proportions_ztest([kB, kA], [test.size, test.size])
print(f"  unpaired proportions_ztest       z = {zu:.3f}   p = {pu:.4f}   (wrong here: the cases are shared)")`;

const outOne = `your 500 cases     challenger right   challenger wrong
  model right                392                 20
  model wrong                 39                 49
accuracies 0.824 and 0.862: a gap of 3.8 points = (39 - 20) / 500
McNemar, on the 59 cases where exactly one model is right
  exact binomial     p = 0.0183   (mid-p 0.0135)
  chi-squared        X2 = 6.119   p = 0.0134
  with correction    X2 = 5.492   p = 0.0191
unpaired two-proportion z-test on the same cases: z = 1.652, p = 0.0986
95% intervals for the gap
  paired     0.0380 +/- 0.0299 = (+0.0081, +0.0679)
  unpaired   0.0380 +/- 0.0450 = (-0.0070, +0.0830)
  the model      alone   (0.7906, 0.8574)
  the challenger alone   (0.8318, 0.8922)`;

const outOneLib = `table (rows: model right, wrong; columns: challenger right, wrong)
[[392  20]
 [ 39  49]]
  McNemar, exact binomial   statistic  20.000   p = 0.0183
  McNemar, chi-squared      statistic   6.119   p = 0.0134
  McNemar, with correction  statistic   5.492   p = 0.0191
  unpaired proportions_ztest       z = 1.652   p = 0.0986   (wrong here: the cases are shared)`;

const codeTwo = `from scipy.stats import binom, norm

cells = np.array([np.sum(right & right_c), np.sum(right & ~right_c),
                  np.sum(~right & right_c), np.sum(~right & ~right_c)]) / N
p11, p10, p01, p00 = cells                        # both right, only the model, only the challenger, neither
psi, gap = p10 + p01, p01 - p10
pA, pB = p11 + p10, p11 + p01
pbar = (pA + pB) / 2
z, zb = norm.ppf(0.975), norm.ppf(0.8)
print(f"the world: both right {p11:.4f}, only the model {p10:.4f}, only the challenger {p01:.4f}, neither {p00:.4f}")
print(f"  gap {gap * 100:.2f} points; variance of the gap per case: shared cases {psi - gap ** 2:.4f},"
      f" separate cases {pA * (1 - pA) + pB * (1 - pB):.4f}")

def mcnemar_p(b, c):
    return np.minimum(1, 2 * binom.cdf(np.minimum(b, c), b + c, 0.5))

def three_tests(probs, n, reps, rng):             # the share of fresh test sets each test rejects
    k = rng.multinomial(n, probs, reps)
    both, b, c = k[:, 0], k[:, 1], k[:, 2]
    mc = mcnemar_p(b, c) <= 0.05
    q = (2 * both + b + c) / (2 * n)
    un = np.abs(c - b) / n >= z * np.sqrt(q * (1 - q) * 2 / n)
    a2 = rng.binomial(n // 2, probs[0] + probs[1], reps)
    b2 = rng.binomial(n // 2, probs[0] + probs[2], reps)
    q2 = (a2 + b2) / n
    ab = np.abs(b2 - a2) / (n // 2) >= z * np.sqrt(q2 * (1 - q2) * 4 / n)
    return mc.mean(), un.mean(), ab.mean()

rng = np.random.default_rng(16)
worlds = (("the real world", cells), ("no gap", np.array([p11, psi / 2, psi / 2, p00])))
print("share of 4,000 test sets that reject at 0.05; separate cases give each model half")
print(f"  {'':16} {'cases':>7} {'McNemar':>9} {'unpaired, same cases':>22} {'separate cases':>16}")
for label, probs in worlds:
    for n in (500, 1000, 2000, 5000, 10000):
        mc, un, ab = three_tests(probs, n, 4000, rng)
        print(f"  {label:16} {n:7,} {mc:9.3f} {un:22.3f} {ab:16.3f}")
        label = ""

def n80(s0, s1):                                  # the normal formula; s0 sets the cut-off, s1 the spread
    return int(np.ceil(((z * s0 + zb * s1) / gap) ** 2))

print("cases for 80% power by the normal formula:")
print(f"  McNemar {n80(np.sqrt(psi), np.sqrt(psi - gap ** 2)):,}"
      f"   unpaired on the same cases {n80(np.sqrt(2 * pbar * (1 - pbar)), np.sqrt(psi - gap ** 2)):,}"
      f"   separate cases {n80(np.sqrt(4 * pbar * (1 - pbar)), np.sqrt(2 * (pA * (1 - pA) + pB * (1 - pB)))):,}")`;

const outTwo = `the world: both right 0.7994, only the model 0.0435, only the challenger 0.0572, neither 0.0999
  gap 1.36 points; variance of the gap per case: shared cases 0.1005, separate cases 0.2553
share of 4,000 test sets that reject at 0.05; separate cases give each model half
                     cases   McNemar   unpaired, same cases   separate cases
  the real world       500     0.132                  0.017            0.069
                     1,000     0.234                  0.034            0.086
                     2,000     0.464                  0.112            0.133
                     5,000     0.848                  0.468            0.281
                    10,000     0.992                  0.884            0.491
  no gap               500     0.033                  0.002            0.046
                     1,000     0.035                  0.001            0.052
                     2,000     0.038                  0.003            0.049
                     5,000     0.043                  0.001            0.053
                    10,000     0.050                  0.002            0.046
cases for 80% power by the normal formula:
  McNemar 4,252   unpaired on the same cases 8,509   separate cases 21,575`;

const codeThree = `from scipy.stats import binom, chi2

share = np.sum(~right & right_c) / np.sum(right != right_c)
print(f"in the world the challenger is the one right on {share:.4f} of the disagreements")
print("given m disagreements, the chance of rejecting at 0.05: with no gap (it should not pass 0.05)")
print("and with the world's lead")
print(f"  {'m':>4}   {'exact':>7} {'mid-p':>7} {'X2':>7} {'X2 corr':>8}   {'exact':>7} {'mid-p':>7} {'X2':>7} {'X2 corr':>8}")
levels = []
for m in range(1, 201):
    c = np.arange(m + 1)
    b, lo = m - c, np.minimum(m - c, c)
    tests = (np.minimum(1, 2 * binom.cdf(lo, m, 0.5)),                                    # exact
             np.minimum(1, 2 * (binom.cdf(lo - 1, m, 0.5) + 0.5 * binom.pmf(lo, m, 0.5))),   # mid-p
             chi2.sf((c - b) ** 2 / m, 1),                                                # chi-squared
             chi2.sf(np.maximum(np.abs(c - b) - 1, 0) ** 2 / m, 1))                       # corrected
    null = [binom.pmf(c, m, 0.5)[p <= 0.05].sum() for p in tests]
    alt = [binom.pmf(c, m, share)[p <= 0.05].sum() for p in tests]
    levels.append(null)
    if m in (6, 10, 11, 20, 30, 50, 100, 200):
        cols = [f"{v:7.4f}" for v in null[:3]] + [f"{null[3]:8.4f}"]
        cols2 = [f"{v:7.4f}" for v in alt[:3]] + [f"{alt[3]:8.4f}"]
        print(f"  {m:>4}   " + " ".join(cols) + "   " + " ".join(cols2))
levels = np.array(levels)
print("over m = 1 to 200, with no gap")
print("  largest " + " ".join(f"{v:7.4f}" for v in levels.max(axis=0))
      + "    average " + " ".join(f"{v:7.4f}" for v in levels.mean(axis=0)))`;

const outThree = `in the world the challenger is the one right on 0.5677 of the disagreements
given m disagreements, the chance of rejecting at 0.05: with no gap (it should not pass 0.05)
and with the world's lead
     m     exact   mid-p      X2  X2 corr     exact   mid-p      X2  X2 corr
     6    0.0313  0.0313  0.0313   0.0313    0.0400  0.0400  0.0400   0.0400
    10    0.0215  0.0215  0.0215   0.0215    0.0332  0.0332  0.0332   0.0332
    11    0.0117  0.0654  0.0654   0.0117    0.0200  0.0923  0.0923   0.0200
    20    0.0414  0.0414  0.0414   0.0414    0.0793  0.0793  0.0793   0.0793
    30    0.0428  0.0428  0.0428   0.0428    0.1019  0.1019  0.1019   0.1019
    50    0.0328  0.0649  0.0649   0.0328    0.1203  0.1898  0.1898   0.1203
   100    0.0352  0.0569  0.0569   0.0352    0.2266  0.2924  0.2924   0.2266
   200    0.0400  0.0560  0.0560   0.0400    0.4466  0.5034  0.5034   0.4466
over m = 1 to 200, with no gap
  largest  0.0499  0.0768  0.1250  0.0492    average  0.0370  0.0475  0.0492  0.0363`;
