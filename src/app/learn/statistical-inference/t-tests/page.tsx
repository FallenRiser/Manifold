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
import PairingLab from "@/components/labs/PairingLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { TTEST_PROBLEMS } from "@/content/inference/ttests";

const r = String.raw;
export const metadata = {
  title: "t-tests — Manifold",
  description:
    "When nothing fixes the spread, estimate it and use Student's t: the one-sample, pooled, Welch and paired t-tests. Measured on a world with known truth: a one-sided 'below target' verdict on lopsided losses reached 13% of the time instead of 5%, a pooled test that rejects a quarter of true claims when sizes and spreads both differ, and pairing, which finds a real gap between two models 93% of the time on 500 shared cases where separate test sets find it 10% of the time. Four worked examples, then thirteen problems with complete solutions.",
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

export default function TTestsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>t-tests</>}
        intro={<>A z-test needs a claim that fixes the spread. For a mean loss, a latency or a handful of scores, nothing
          does: the spread has to be estimated from the same data, and the statistic follows Student&rsquo;s t. This page
          builds the one-sample, two-sample and paired t-tests, measures how far they can be trusted on the world&rsquo;s
          lopsided losses, and shows that scoring two models on the same cases turns a test that almost never sees a
          real gap into one that almost always does.</>}
      />

      <div className="lesson">
        <h2>One recipe, with the spread estimated</h2>
        <p>
          The recipe is the one from the last page: the estimate, minus what the claim says it should be, divided by its
          standard error. The difference is that the standard error is now built from <M>s</M>, the sample&rsquo;s own
          spread. <Link href="/learn/statistical-inference/students-t" style={link}>Student&rsquo;s t</Link> showed what
          that does: dividing a normal estimate by an estimated spread gives a statistic with heavier tails than the
          normal, by an amount set by the degrees of freedom of the spread.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            A <strong>t-test</strong> computes
          </p>
          <MathBlock>{String.raw`t = \frac{\text{estimate} - \text{its value under } H_0}{\text{its estimated standard error}}`}</MathBlock>
          <p>
            and reads the p-value from Student&rsquo;s t with the matching degrees of freedom. The four common forms are
          </p>
          <MathBlock>{String.raw`\begin{gathered} \text{one sample: } t = \frac{\bar x - \mu_0}{s/\sqrt n}, \quad n - 1 \text{ df}; \\ \text{paired, with } d_i = x_i - y_i{:}\quad t = \frac{\bar d}{s_d/\sqrt n}, \quad n - 1 \text{ df}; \end{gathered}`}</MathBlock>
          <MathBlock>{String.raw`\begin{gathered} \text{two samples, pooled: } t = \frac{\bar x_1 - \bar x_2}{s_p\sqrt{1/n_1 + 1/n_2}}, \quad n_1 + n_2 - 2 \text{ df}, \\ \text{with } s_p^2 = \frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}; \end{gathered}`}</MathBlock>
          <MathBlock>{String.raw`\begin{gathered} \text{two samples, Welch: } t = \frac{\bar x_1 - \bar x_2}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}, \\ \nu = \frac{\left(s_1^2/n_1 + s_2^2/n_2\right)^2}{\dfrac{(s_1^2/n_1)^2}{n_1 - 1} + \dfrac{(s_2^2/n_2)^2}{n_2 - 1}} \text{ df}. \end{gathered}`}</MathBlock>
          <p>
            For normal data the one-sample and paired statistics follow t exactly, and so does the pooled one when both
            groups share one spread. Welch&rsquo;s is a close approximation. For other data all four are approximations
            that improve as <M>n</M> grows.
          </p>
        </div>

        <h2>One sample: a mean loss against a target</h2>
        <p>
          Say the team&rsquo;s target is a mean log-loss below 0.45. Your 500 losses average 0.4307: below the target,
          but by less than one standard error. The claim to be shown is &ldquo;below 0.45&rdquo;, so it goes in the
          alternative and the test is one-sided. The second half of the cell asks how far the test can be trusted here: it
          tests the <em>true</em> mean loss on 10,000 fresh test sets of each size, a claim that is right, so each side
          should reject 2.5% of the time.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          On your test set <M>{String.raw`t = -0.661`}</M> and the one-sided p is 0.254: the data do not show that the
          target is met. The table is the warning. On a normal feature of the world each side rejects about 2.5% at
          every size, as promised. On the losses the two sides come apart. At 50 cases the test calls the mean too low
          9.6% of the time and too high 0.4%; a one-sided test of a target set exactly at the truth says &ldquo;below
          target&rdquo; 12.9% of the time instead of 5%. At 500 cases it says so 7.4% of the time, and at 2,000 still
          6.1%.
        </p>
        <p>
          The reason is the shape of the losses. Half of them are below 0.18, one in ten is above 1, and that tenth carries
          48% of the total. A sample that happens to miss some of the rare large losses has a low mean and, at the same
          time, a small <M>s</M>, so its <M>t</M> is pushed down twice. In the world&rsquo;s losses the sample mean and the
          sample variance have a correlation of about 0.8 at every sample size (the proof derives it from the skewness).
          Student&rsquo;s t showed the same thing as one-sided misses of the interval. In a test it means that a claim that
          a model beats a loss target is made too easily. On lopsided data, check with a method that does not lean on
          the normal shape, such as the bootstrap or a permutation test in chapter 5.
        </p>

        <h2>Two samples: pooled or Welch</h2>
        <p>
          Two independent groups: is the model&rsquo;s loss the same on cases of class 0 and class 1? In the world it is
          not: 0.4524 against 0.3543. Your test set splits into 243 and 257 cases, and the cell runs both two-sample
          tests on them. Its second half checks the two tests where the answer is known by construction: pairs of normal
          samples with equal means but different sizes and spreads, 20,000 of each kind.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · both tabs print this">{outTwo}</CodeOutput>

        <p>
          On your cases both versions give p &asymp; 0.25: a real gap of 0.098 goes unseen, because the losses are so
          spread out. The two tests agree closely here (<M>t</M> = 1.141 and 1.132) because the groups are nearly the same
          size; with exactly equal sizes the two statistics are identical (problem 2).
        </p>
        <p>
          They part company when sizes and spreads both differ. With 10 values of spread 3 against 40 of spread 1, the
          pooled test rejects a true claim 25.6% of the time; Welch&rsquo;s 4.9%. Swap the spreads and the pooled test
          rejects 0.13% of the time, which sounds safe and means it has almost no power. With equal sizes, or equal
          spreads, both are fine. The pooled variance weights each group by its degrees of freedom, so the large group
          dominates it; the true standard error weights each group by <M>{String.raw`1/n`}</M>, so the small group
          dominates that (problem 12). Welch&rsquo;s test costs almost nothing when the spreads are equal and protects you
          when they are not, so it is the safer default. In scipy, <code>ttest_ind</code> pools unless you pass{" "}
          <code>equal_var=False</code>; R&rsquo;s <code>t.test</code> uses Welch&rsquo;s unless told otherwise.
        </p>

        <h2>Pairs: the same cases, twice</h2>
        <p>
          Before the model was fitted to its 2,000 training rows, an early version was fitted to the first 200. In the
          world the early model&rsquo;s mean loss is 0.4298 and the model&rsquo;s 0.4033: the extra rows lowered the loss
          by 0.0265. Score both on your 500 cases and ask whether the gap is real. One way treats the two columns of 500
          losses as two samples. But they are not independent: each row is one case, and a case that is hard for one model
          is hard for the other. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>On your 500 cases, Welch&rsquo;s test on the two columns of losses gives p = 0.58. What does a paired
            test of the same 500 cases give?</>}
          options={[
            "About the same, around 0.6: it is the same 1,000 numbers",
            "Somewhat smaller, around 0.2",
            "Far smaller, below 0.01",
            "Larger: pairing gives up degrees of freedom",
          ]}
          nudge="Locked in. The cell's 'as pairs' line answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codePair} withLibrary={codePairLib} />
        <CodeOutput label="output · both tabs print this">{outPair}</CodeOutput>

        <p>
          The two models&rsquo; losses on your cases have a correlation of 0.969. As two samples, the standard error of
          the gap is 0.0428 and p = 0.58. As pairs, the 500 differences are a single sample whose spread is 0.176, the
          standard error is 0.0079, and p = 0.0029. The spread of a difference is
        </p>
        <MathBlock>{String.raw`s_d^2 = s_1^2 + s_2^2 - 2 r s_1 s_2,`}</MathBlock>
        <p>
          and with <M>{String.raw`r = 0.969`}</M> the last term removes 97% of the first two. What is left is the part of
          the losses that depends on which model made them; the rest depended only on which case it was. The early model
          is worse on only 56% of the world&rsquo;s cases, but by enough, on average, for 500 pairs to show it.
        </p>
        <p>
          The table repeats this on fresh test sets. Giving each model its own cases, so that Welch&rsquo;s test is the
          right one, finds the gap 9.9% of the time at 500 cases and 23% at 2,000. Pairing finds it 93% of the time at 500
          and every time at 2,000; to match 500 shared cases, separate test sets would need about 15,000 cases for each
          model (problem 10). The middle column is the trap: Welch&rsquo;s test on shared cases assumes an independence
          that is not there, its standard error is five times too large, and it found the gap in 1 test set out of 12,000.
          The last column checks the paired test itself. Testing the true gap, it rejects 5.0% of the time at 500 cases,
          as it should.
        </p>
        <p>
          For right-or-wrong outcomes on one test set, pairing becomes McNemar&rsquo;s test, and across cross-validation
          folds it needs one more correction. Both are in chapter 5.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start at 500 cases with both models on the same cases. The dots hug the dashed line of equal losses:
            a case that is hard for one model is hard for the other. Draw 100 test sets and compare the two stacks of
            intervals. Then give each model its own cases, and try 50 and 2,000 cases.</>}
          insight={<>Over 20,000 test sets of 500 cases, the paired t finds the early model&rsquo;s higher loss 91.9% of
            the time, and Welch&rsquo;s t on the same cases essentially never: it counts the variation from case to case,
            which both models share, as noise in the gap. With separate cases, where Welch&rsquo;s test is the right one,
            it finds the gap 9.7% of the time at 500 cases and 23.8% at 2,000. The gap belongs to the models; most of the
            spread belongs to the cases, and pairing subtracts it.</>}
        >
          <PairingLab />
        </LabFrame>

        <Callout color={MINT} title="The first t-test was paired">
          <p style={{ marginBottom: 0 }}>
            Student&rsquo;s 1908 paper illustrated the new distribution with Cushny and Peebles&rsquo; measurements of the
            extra sleep two drugs gave the same ten patients. He worked with the ten differences, one per patient, so the
            first t-test in print was a paired one (worked example 4 runs it). Unequal spreads took longer. Behrens posed
            the problem in 1929 and Fisher answered it with a fiducial argument; the practical answer came from Welch, in
            1938 and 1947, and from Satterthwaite, whose 1946 approximation gives the degrees of freedom above.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.0292, -0.661, 0.254"
          title="Is the target met?"
          technique="the claim you want to show goes in the alternative, so the test is one-sided in its direction"
          given={<>Your 500 losses have mean 0.43072 and <M>s = 0.65193</M>. The target is a mean loss below 0.45. Do the
            data show that the target is met?</>}
          read={<>A mean against a fixed value, with the spread estimated: a one-sample t-test. &ldquo;Below 0.45&rdquo;
            is what has to be shown, so <M>{String.raw`H_1\colon \mu < 0.45`}</M> and only the lower tail counts.</>}
          plan={<>Standard error, then <M>t</M>, then the lower tail of <M>{String.raw`t_{499}`}</M>.</>}
          steps={[
            { do: <>Find the standard error of the mean loss.</>, math: r`\text{SE} = \frac{0.65193}{\sqrt{500}} = 0.0292` },
            { do: <>How many standard errors is the mean below the target?</>, math: r`t = \frac{0.43072 - 0.45}{0.02916} = -0.661` },
            { do: <>You want to show “below”, so only the lower tail counts. With 499 degrees of freedom:</>, math: r`p = P(t_{499} \le -0.661) = 0.254`, why: <>If the true mean loss were exactly 0.45, one test set in four would look at least this good. So the target isn’t shown to be met.</> },
          ]}
          answer={<><M>{String.raw`t = -0.661`}</M>, one-sided p = 0.254. The data do not show the target is met.</>}
          check={<>With 499 degrees of freedom t is almost normal: <M>{String.raw`\Phi(-0.661) = 0.254`}</M> as well. And
            the cell&rsquo;s table says that even a significant result here would deserve suspicion: on these lopsided
            losses, a true target is called &ldquo;met&rdquo; 7.4% of the time at 500 cases.</>}
          trap={<>Putting the hoped-for claim in the null. With <M>{String.raw`H_0\colon \mu < 0.45`}</M>, failing to
            reject would look like support, but it is only an absence of evidence: the burden belongs on the claim that
            the target is met.</>}
        />

        <Worked
          n={2}
          verify="4.305, 1.858, 7.42, 2.544, 3.144"
          title="A new serving path, pooled and Welch"
          technique="when the small group has the large spread, Welch's standard error is the honest one"
          given={<>Eight requests on a new serving path average 84 ms with <M>s = 12</M>; thirty on the old path average
            76 ms with <M>s = 4</M>. Is the new path slower? The 97.5% points of t are 2.365 on 7 degrees of freedom,
            2.306 on 8 and 2.028 on 36.</>}
          read={<>Two independent groups whose sizes and spreads both differ: exactly where the pooled test and
            Welch&rsquo;s can disagree.</>}
          plan={<>Welch&rsquo;s standard error, <M>t</M> and <M>{String.raw`\nu`}</M>; then the pooled versions for
            comparison.</>}
          parts={[
            {
              title: <>Welch’s test</>,
              steps: [
                { do: <>Each group has its own variance, divided by its own size.</>, math: r`\text{SE} = \sqrt{\frac{12^2}{8} + \frac{4^2}{30}} = \sqrt{18 + 0.533} = 4.305`, why: <>Nearly all of it comes from the 8 requests on the new path.</> },
                { do: <>Divide the gap by it.</>, math: r`t = \frac{84 - 76}{4.305} = 1.858` },
                { do: <>Find the degrees of freedom.</>, math: r`\nu = \frac{(18 + 0.533)^2}{\frac{18^2}{7} + \frac{0.533^2}{29}} = 7.42` },
                { do: <>So the cut-off lies between 2.306 and 2.365. And 1.858 is below both.</> },
              ],
              so: <>t = 1.858, p = 0.10. “Slower” isn’t shown.</>,
            },
            {
              title: <>The pooled test</>,
              steps: [
                { do: <>It assumes that both groups have the same spread, and mixes the two variances.</>, math: r`s_p^2 = \frac{7 \cdot 144 + 29 \cdot 16}{36} = 40.89` },
                { do: <>The standard error:</>, math: r`\sqrt{40.89\left(\frac18 + \frac{1}{30}\right)} = 2.544` },
                { do: <>Divide the gap by it.</>, math: r`t = \frac{8}{2.544} = 3.144` },
                { do: <>The cut-off with 36 degrees of freedom is 2.028.</> },
              ],
              so: <>t = 3.144, p = 0.0033. It says “slower”, but it lends the 8 noisy requests the small spread of the other 30.</>,
            },
          ]}
          answer={<>Welch: <M>t = 1.858</M> on 7.42 df, p = 0.10, not shown. Pooled: <M>t = 3.144</M>, p = 0.0033,
            &ldquo;slower&rdquo;. Trust Welch.</>}
          check={<>Three times the spread on a quarter of the requests is the cell&rsquo;s first size row, where pooling
            rejects 25.6% of true claims. The pooled standard error here is 59% of Welch&rsquo;s.</>}
          trap={<>Reporting the pooled p = 0.0033 because it is scipy&rsquo;s default. The new path&rsquo;s mean alone has
            a standard error of <M>{String.raw`12/\sqrt 8 = 4.2`}</M> ms, so no honest standard error for the difference
            can be 2.5.</>}
        />

        <Worked
          n={3}
          verify="0.1758, 0.00786, 2.99, 0.0428, 0.55"
          title="Pairing from the summary numbers"
          technique="the variance of a difference subtracts twice the covariance"
          given={<>On your 500 cases the early model&rsquo;s losses have <M>s = 0.7021</M>, the model&rsquo;s{" "}
            <M>s = 0.6519</M>, the correlation between them is 0.9690, and the mean gap is 0.0235. Test whether the gap is
            real, as pairs and as two samples.</>}
          read={<>One set of cases, two measurements each: the differences are one sample. Their spread follows from the
            two spreads and the correlation.</>}
          plan={<>Spread of the differences, the paired <M>t</M>; then the unpaired standard error for contrast.</>}
          parts={[
            {
              title: <>As pairs</>,
              steps: [
                { do: <>Every case has two losses. The variance of a difference is the sum of both variances, minus twice the covariance.</>, math: r`s_d^2 = 0.7021^2 + 0.6519^2 - 2 \cdot 0.969 \cdot 0.7021 \cdot 0.6519 = 0.0309` },
                { do: <>Take the root.</>, math: r`s_d = \sqrt{0.0309} = 0.1758` },
                { do: <>The standard error of the mean difference:</>, math: r`\frac{0.1758}{\sqrt{500}} = 0.00786` },
                { do: <>Divide the gap by it.</>, math: r`t = \frac{0.0235}{0.00786} = 2.99` },
              ],
              so: <>t = 2.99, p = 0.003. The gap is real.</>,
            },
            {
              title: <>As two samples</>,
              steps: [
                { do: <>Without the pairs, there’s no covariance to take away.</>, math: r`\sqrt{\frac{0.7021^2 + 0.6519^2}{500}} = 0.0428` },
                { do: <>The same gap, divided by that:</>, math: r`t = \frac{0.0235}{0.0428} = 0.55` },
              ],
              so: <>t = 0.55. The gap drowns in the differences between the cases.</>,
            },
          ]}
          answer={<>Paired: <M>t = 2.99</M>, p = 0.003, and the gap is real. As two samples: <M>t = 0.55</M>.</>}
          check={<>The cell, working from the 500 differences themselves, prints SE 0.0079 and <M>t = 2.989</M>.</>}
          trap={<>Dropping the covariance term. That is the unpaired standard error, 0.0428, and on shared cases it is not
            a cautious choice but the wrong variance.</>}
        />

        <Worked
          n={4}
          verify="1.58, 1.230, 4.062, 1.861"
          title="Student's own example"
          technique="a paired test is a one-sample test of the differences"
          given={<>Ten patients took each of two sleeping drugs on different nights. Extra hours of sleep on drug 1: 0.7,
            &minus;1.6, &minus;0.2, &minus;1.2, &minus;0.1, 3.4, 3.7, 0.8, 0.0, 2.0; on drug 2, the same patients in the
            same order: 1.9, 0.8, 1.1, 0.1, &minus;0.1, 4.4, 5.5, 1.6, 4.6, 3.4. Do the drugs differ? The 97.5% point of{" "}
            <M>{String.raw`t_9`}</M> is 2.262.</>}
          read={<>Each patient is measured twice. The patients differ hugely from one another, and the differences remove
            that.</>}
          plan={<>Differences, their mean and <M>s</M>, the paired <M>t</M>; then Welch&rsquo;s <M>t</M> on the two rows
            for contrast.</>}
          parts={[
            {
              title: <>Paired</>,
              steps: [
                { do: <>Subtract patient by patient: drug 2 minus drug 1.</>, math: r`1.2, \; 2.4, \; 1.3, \; 1.3, \; 0.0, \; 1.0, \; 1.8, \; 0.8, \; 4.6, \; 1.4` },
                { do: <>Their mean:</>, math: r`\bar d = \frac{15.8}{10} = 1.58` },
                { do: <>Their standard deviation is 1.230. So the standard error is</>, math: r`\frac{1.230}{\sqrt{10}} = 0.389` },
                { do: <>Divide.</>, math: r`t = \frac{1.58}{0.389} = 4.062` },
                { do: <>The cut-off for 9 degrees of freedom is 2.262.</> },
              ],
              so: <>t = 4.062, p = 0.0028. Drug 2 gives more sleep.</>,
            },
            {
              title: <>Without the pairs</>,
              steps: [
                { do: <>Now take each row by itself. The means are 0.75 and 2.33, and the standard deviations 1.789 and 2.002.</>, math: r`\sqrt{\frac{1.789^2}{10} + \frac{2.002^2}{10}} = 0.849` },
                { do: <>The gap between the means is the same as before.</>, math: r`t = \frac{2.33 - 0.75}{0.849} = 1.861` },
              ],
              so: <>t = 1.861, p = 0.079. The differences between the patients hide the effect.</>,
            },
          ]}
          answer={<>Paired: <M>t = 4.062</M>, p = 0.0028, so drug 2 gives more sleep. Ignoring the pairing:{" "}
            <M>t = 1.861</M>, not significant.</>}
          check={<>Nine of the ten patients slept longer on drug 2, and the tenth tied: the pattern is plain once each
            patient is compared with themselves.</>}
          trap={<>Treating the rows as two groups of patients. The two rows have a correlation of 0.80, because a patient
            who sleeps poorly on one drug sleeps poorly on the other.</>}
        />

        <Practice
          problems={TTEST_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>s</M> is the <M>n - 1</M> standard deviation, quantiles of t are given
            where a problem needs one, and p-values quoted in the solutions come from software. The third band has
            progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>The variance of a difference subtracts the covariance.</strong> Pairing turns{" "}
            <M>{String.raw`2\sigma^2`}</M> into <M>{String.raw`2\sigma^2(1-\rho)`}</M>, so <M>n</M> shared cases are worth{" "}
            <M>{String.raw`n/(1-\rho)`}</M> separate ones.
          </li>
          <li>
            <strong>Cauchy&ndash;Schwarz bounds Welch&rsquo;s degrees of freedom.</strong> They lie between the smaller
            group&rsquo;s and the pooled count, and reach the pooled count only when the variances of the two means are in
            proportion to their degrees of freedom.
          </li>
          <li>
            <strong>Two weightings disagree.</strong> Pooling weights the variances by degrees of freedom; the standard
            error weights them by <M>{String.raw`1/n`}</M>. When the small group has the large spread, the pooled
            standard error is far too small.
          </li>
          <li>
            <strong>Pairing spends degrees of freedom.</strong> Compare whole half-widths, multiplier and standard error
            together: the break-even correlation is large for five pairs and negligible for a real test set.
          </li>
        </ul>

        <Proof title="why the pooled statistic is exactly t, why pairing shrinks the variance, where Welch's degrees of freedom come from, and why skewed data tilt t">
          <p>
            <strong>Pooled.</strong> Let both groups be normal with one variance <M>{String.raw`\sigma^2`}</M>. Then{" "}
            <M>{String.raw`\bar x_1 - \bar x_2 \sim N\big(\mu_1 - \mu_2,\ \sigma^2(1/n_1 + 1/n_2)\big)`}</M>, and{" "}
            <M>{String.raw`(n_i - 1)s_i^2/\sigma^2 \sim \chi^2_{n_i - 1}`}</M>, independent of each other and of both means.
            Independent chi-squareds add, so
          </p>
          <MathBlock>{String.raw`V = \frac{(n_1 + n_2 - 2)s_p^2}{\sigma^2} = \frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{\sigma^2} \sim \chi^2_{n_1 + n_2 - 2}.`}</MathBlock>
          <p>
            Under <M>{String.raw`H_0\colon \mu_1 = \mu_2`}</M>, <M>{String.raw`Z = (\bar x_1 - \bar x_2)/(\sigma\sqrt{1/n_1 + 1/n_2})`}</M>{" "}
            is standard normal and independent of <M>V</M>, and the pooled statistic is{" "}
            <M>{String.raw`Z/\sqrt{V/(n_1 + n_2 - 2)}`}</M>: a <M>t</M> on <M>{String.raw`n_1 + n_2 - 2`}</M> degrees of
            freedom. With unequal variances <M>V</M> is no longer a chi-squared, which is where the argument, and the
            test, break.
          </p>
          <p>
            <strong>Pairing.</strong> For a pair <M>{String.raw`(X, Y)`}</M> with spreads{" "}
            <M>{String.raw`\sigma_X, \sigma_Y`}</M> and correlation <M>{String.raw`\rho`}</M>,
          </p>
          <MathBlock>{String.raw`\operatorname{Var}(X - Y) = \sigma_X^2 + \sigma_Y^2 - 2\rho\,\sigma_X\sigma_Y.`}</MathBlock>
          <p>
            The differences of independent pairs are independent, so the paired statistic is the one-sample statistic of
            the <M>{String.raw`d_i`}</M>, exactly <M>{String.raw`t_{n-1}`}</M> when the differences are normal. Its squared
            standard error is <M>{String.raw`1 - 2\rho\sigma_X\sigma_Y/(\sigma_X^2 + \sigma_Y^2)`}</M> times the
            unpaired one, which is <M>{String.raw`1 - \rho`}</M> for equal spreads.
          </p>
          <p>
            <strong>Welch&ndash;Satterthwaite.</strong> Write <M>{String.raw`V = s_1^2/n_1 + s_2^2/n_2`}</M> and{" "}
            <M>{String.raw`\theta_i = \sigma_i^2/n_i`}</M>. For normal data{" "}
            <M>{String.raw`\operatorname{Var}(s_i^2) = 2\sigma_i^4/(n_i - 1)`}</M>, so
          </p>
          <MathBlock>{String.raw`E[V] = \theta_1 + \theta_2, \qquad \operatorname{Var}(V) = \frac{2\theta_1^2}{n_1 - 1} + \frac{2\theta_2^2}{n_2 - 1}.`}</MathBlock>
          <p>
            <M>V</M> is not a scaled chi-squared, but it can be matched to one. A{" "}
            <M>{String.raw`c\,\chi^2_\nu/\nu`}</M> has mean <M>c</M> and variance <M>{String.raw`2c^2/\nu`}</M>; matching
            both moments gives <M>{String.raw`c = \theta_1 + \theta_2`}</M> and
          </p>
          <MathBlock>{String.raw`\nu = \frac{2(E V)^2}{\operatorname{Var} V} = \frac{(\theta_1 + \theta_2)^2}{\theta_1^2/(n_1 - 1) + \theta_2^2/(n_2 - 1)},`}</MathBlock>
          <p>
            with each <M>{String.raw`\theta_i`}</M> replaced by its estimate <M>{String.raw`s_i^2/n_i`}</M>. The
            numerator then follows a standard normal over an approximate <M>{String.raw`\sqrt{\chi^2_\nu/\nu}`}</M>: an
            approximate <M>{String.raw`t_\nu`}</M>.
          </p>
          <p>
            <strong>Skew.</strong> Take <M>{String.raw`E x = 0`}</M>, with variance <M>{String.raw`\sigma^2`}</M> and third
            central moment <M>{String.raw`\mu_3`}</M>, and write <M>{String.raw`(n-1)s^2 = \sum x_i^2 - n\bar x^2`}</M>.
            Only matching indices survive in the covariances:
          </p>
          <MathBlock>{String.raw`\begin{gathered} \operatorname{Cov}\Big(\bar x, \sum_j x_j^2\Big) = \frac{1}{n}\sum_i E[x_i^3] = \mu_3, \qquad \operatorname{Cov}(\bar x, n\bar x^2) = nE[\bar x^3] = \frac{\mu_3}{n}, \\ \operatorname{Cov}(\bar x, s^2) = \frac{\mu_3 - \mu_3/n}{n - 1} = \frac{\mu_3}{n}. \end{gathered}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            With <M>{String.raw`\operatorname{Var}(\bar x) = \sigma^2/n`}</M> and{" "}
            <M>{String.raw`\operatorname{Var}(s^2) \approx (\mu_4 - \sigma^4)/n`}</M>, the correlation tends to{" "}
            <M>{String.raw`\gamma/\sqrt{\kappa - 1}`}</M>, where <M>{String.raw`\gamma = \mu_3/\sigma^3`}</M> is the
            skewness and <M>{String.raw`\kappa = \mu_4/\sigma^4`}</M> the kurtosis. The <M>n</M> cancels, so the tilt never
            goes away; only its effect on <M>t</M> shrinks, as <M>{String.raw`1/\sqrt n`}</M>. For the world&rsquo;s
            losses <M>{String.raw`\gamma = 3.96`}</M> and <M>{String.raw`\kappa = 25.6`}</M>, giving 0.80, which is what
            samples of 10, 50 and 500 losses show. For normal data <M>{String.raw`\mu_3 = 0`}</M>, and the mean and the
            variance are independent.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every test so far has compared means.{" "}
            <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>The next page</Link> tests counts
            spread across categories: whether a model&rsquo;s errors fall evenly across the classes, and whether two ways
            of sorting the same cases are independent. Those are the chi-squared tests, built on the distribution of the
            same name.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "z-tests", href: "/learn/statistical-inference/z-tests" },
            { label: "Student's t", href: "/learn/statistical-inference/students-t" },
            { label: "Intervals when σ is unknown", href: "/learn/statistical-inference/t-intervals" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Hypothesis tests and p-values", href: "/learn/linear-regression/hypothesis-tests-and-p-values" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/z-tests", label: "z-tests" }}
          next={{ href: "/learn/statistical-inference/chi-squared-tests", label: "Chi-squared tests" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from scipy.stats import t

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])   # each case's log-loss
x = loss[test]
n = x.size
se = x.std(ddof=1) / np.sqrt(n)
T = (x.mean() - 0.45) / se
print(f"your {n} losses: mean {x.mean():.4f}, s {x.std(ddof=1):.4f}, standard error {se:.5f}")
print(f"target 0.45, claim 'the mean loss is below it': t = {T:.3f}, one-sided p = {t.cdf(T, n - 1):.4f}")

rng = np.random.default_rng(13)
def t_stats(v, n, reps=10000):           # t against v's true mean, on fresh test sets of n cases
    out = []
    for _ in range(reps // 1000):
        s = v[rng.integers(0, N, (1000, n))]
        out.append((s.mean(axis=1) - v.mean()) / (s.std(axis=1, ddof=1) / np.sqrt(n)))
    return np.concatenate(out)

noise = X_world[:, 7]                    # one of the world's pure N(0, 1) features
print(f"the true mean loss is {loss.mean():.5f}; testing it on 10,000 fresh test sets per size, at 0.05")
print("            the losses: rejected when t is                 a normal feature")
print("  cases    too low   too high   too low, one-sided        too low   too high")
for n in (10, 50, 100, 500, 2000):
    c2, c1 = t.ppf(0.975, n - 1), t.ppf(0.95, n - 1)
    T, Tn = t_stats(loss, n), t_stats(noise, n)
    print(f"{n:>7,} {np.mean(T <= -c2):>10.4f} {np.mean(T >= c2):>10.4f} {np.mean(T <= -c1):>20.4f}"
          f" {np.mean(Tn <= -c2):>14.4f} {np.mean(Tn >= c2):>10.4f}")`;

const codeOneLib = `from scipy.stats import ttest_1samp

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
x = loss[test]
n = x.size
res = ttest_1samp(x, 0.45, alternative="less")             # H1: the mean loss is below 0.45
print(f"your {n} losses: mean {x.mean():.4f}, s {x.std(ddof=1):.4f}, standard error {x.std(ddof=1) / np.sqrt(n):.5f}")
print(f"target 0.45, claim 'the mean loss is below it': t = {res.statistic:.3f}, one-sided p = {res.pvalue:.4f}")

rng = np.random.default_rng(13)
def rejections(v, n, reps=10000):        # two-sided p and the sign of t, plus the one-sided p
    two, side, one = [], [], []
    for _ in range(reps // 1000):
        s = v[rng.integers(0, N, (1000, n))]
        r = ttest_1samp(s, v.mean(), axis=1)
        two.append(r.pvalue); side.append(np.sign(r.statistic))
        one.append(ttest_1samp(s, v.mean(), axis=1, alternative="less").pvalue)
    return np.concatenate(two), np.concatenate(side), np.concatenate(one)

noise = X_world[:, 7]
print(f"the true mean loss is {loss.mean():.5f}; testing it on 10,000 fresh test sets per size, at 0.05")
print("            the losses: rejected when t is                 a normal feature")
print("  cases    too low   too high   too low, one-sided        too low   too high")
for n in (10, 50, 100, 500, 2000):
    p, sg, p1 = rejections(loss, n)
    pn, sgn, _ = rejections(noise, n)
    print(f"{n:>7,} {np.mean((p <= 0.05) & (sg < 0)):>10.4f} {np.mean((p <= 0.05) & (sg > 0)):>10.4f} {np.mean(p1 <= 0.05):>20.4f}"
          f" {np.mean((pn <= 0.05) & (sgn < 0)):>14.4f} {np.mean((pn <= 0.05) & (sgn > 0)):>10.4f}")`;

const outOne = `your 500 losses: mean 0.4307, s 0.6519, standard error 0.02915
target 0.45, claim 'the mean loss is below it': t = -0.661, one-sided p = 0.2543
the true mean loss is 0.40327; testing it on 10,000 fresh test sets per size, at 0.05
            the losses: rejected when t is                 a normal feature
  cases    too low   too high   too low, one-sided        too low   too high
     10     0.1929     0.0011               0.2342         0.0219     0.0282
     50     0.0962     0.0043               0.1289         0.0253     0.0255
    100     0.0734     0.0060               0.1103         0.0246     0.0232
    500     0.0467     0.0135               0.0737         0.0250     0.0243
  2,000     0.0338     0.0207               0.0614         0.0256     0.0286`;

const codeTwo = `from scipy.stats import t

def pooled(a, b):                        # works on one pair of samples, or on rows of many
    n1, n2 = a.shape[-1], b.shape[-1]
    sp2 = ((n1 - 1) * a.var(axis=-1, ddof=1) + (n2 - 1) * b.var(axis=-1, ddof=1)) / (n1 + n2 - 2)
    T = (a.mean(axis=-1) - b.mean(axis=-1)) / np.sqrt(sp2 * (1 / n1 + 1 / n2))
    return T, n1 + n2 - 2

def welch(a, b):
    v1, v2 = a.var(axis=-1, ddof=1) / a.shape[-1], b.var(axis=-1, ddof=1) / b.shape[-1]
    T = (a.mean(axis=-1) - b.mean(axis=-1)) / np.sqrt(v1 + v2)
    df = (v1 + v2) ** 2 / (v1 ** 2 / (a.shape[-1] - 1) + v2 ** 2 / (b.shape[-1] - 1))
    return T, df

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
print(f"the world: mean loss {loss[y_world == 0].mean():.4f} on class 0, {loss[y_world == 1].mean():.4f} on class 1")
a, b = loss[test][y_world[test] == 0], loss[test][y_world[test] == 1]
print(f"your test set: class 0 {a.size} cases, mean {a.mean():.4f}, s {a.std(ddof=1):.4f};"
      f" class 1 {b.size} cases, mean {b.mean():.4f}, s {b.std(ddof=1):.4f}")
for name, test_ in (("pooled", pooled), ("Welch", welch)):
    T, df = test_(a, b)
    print(f"  {name:<6}  t = {T:.3f}, df = {df:.1f}, two-sided p = {2 * t.sf(abs(T), df):.4f}")

print("equal means, 20,000 pairs of normal samples each: how often each test rejects at 0.05")
print("  sizes      spreads    pooled    Welch")
rng = np.random.default_rng(14)
for (n1, s1), (n2, s2) in (((10, 3), (40, 1)), ((10, 1), (40, 3)), ((25, 3), (25, 1)), ((10, 1), (40, 1))):
    A, B = rng.normal(0, s1, (20000, n1)), rng.normal(0, s2, (20000, n2))
    rates = [np.mean(2 * t.sf(np.abs(T), df) <= 0.05) for T, df in (pooled(A, B), welch(A, B))]
    print(f"  {n1:>2} and {n2:<2}  {s1} and {s2}  {rates[0]:>9.4f} {rates[1]:>8.4f}")`;

const codeTwoLib = `from scipy.stats import ttest_ind

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
print(f"the world: mean loss {loss[y_world == 0].mean():.4f} on class 0, {loss[y_world == 1].mean():.4f} on class 1")
a, b = loss[test][y_world[test] == 0], loss[test][y_world[test] == 1]
print(f"your test set: class 0 {a.size} cases, mean {a.mean():.4f}, s {a.std(ddof=1):.4f};"
      f" class 1 {b.size} cases, mean {b.mean():.4f}, s {b.std(ddof=1):.4f}")
for name, equal in (("pooled", True), ("Welch", False)):
    r = ttest_ind(a, b, equal_var=equal)                    # the default is equal_var=True: pooled
    print(f"  {name:<6}  t = {r.statistic:.3f}, df = {r.df:.1f}, two-sided p = {r.pvalue:.4f}")

print("equal means, 20,000 pairs of normal samples each: how often each test rejects at 0.05")
print("  sizes      spreads    pooled    Welch")
rng = np.random.default_rng(14)
for (n1, s1), (n2, s2) in (((10, 3), (40, 1)), ((10, 1), (40, 3)), ((25, 3), (25, 1)), ((10, 1), (40, 1))):
    A, B = rng.normal(0, s1, (20000, n1)), rng.normal(0, s2, (20000, n2))
    rates = [np.mean(ttest_ind(A, B, axis=1, equal_var=e).pvalue <= 0.05) for e in (True, False)]
    print(f"  {n1:>2} and {n2:<2}  {s1} and {s2}  {rates[0]:>9.4f} {rates[1]:>8.4f}")`;

const outTwo = `the world: mean loss 0.4524 on class 0, 0.3543 on class 1
your test set: class 0 243 cases, mean 0.4649, s 0.7439; class 1 257 cases, mean 0.3984, s 0.5505
  pooled  t = 1.141, df = 498.0, two-sided p = 0.2545
  Welch   t = 1.132, df = 444.8, two-sided p = 0.2584
equal means, 20,000 pairs of normal samples each: how often each test rejects at 0.05
  sizes      spreads    pooled    Welch
  10 and 40  3 and 1     0.2557   0.0493
  10 and 40  1 and 3     0.0013   0.0508
  25 and 25  3 and 1     0.0548   0.0514
  10 and 40  1 and 1     0.0473   0.0487`;

const codePair = `from scipy.stats import t
from sklearn.linear_model import LogisticRegression

early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[:200], y_train[:200])
rows = np.arange(N)
loss = -np.log(model.predict_proba(X_world)[rows, y_world])           # the model, on 2,000 rows
loss_e = -np.log(early.predict_proba(X_world)[rows, y_world])         # the early model, on the first 200
d = loss_e - loss
print(f"the world: mean loss {loss_e.mean():.5f} early, {loss.mean():.5f} the model, gap {d.mean():.5f}")
a, b, dd, n = loss_e[test], loss[test], d[test], test.size
print(f"your {n} cases: early {a.mean():.4f} (s {a.std(ddof=1):.4f}), model {b.mean():.4f} (s {b.std(ddof=1):.4f}),"
      f" correlation {np.corrcoef(a, b)[0, 1]:.4f}")
v1, v2 = a.var(ddof=1) / n, b.var(ddof=1) / n
T, df = (a.mean() - b.mean()) / np.sqrt(v1 + v2), (v1 + v2) ** 2 / (v1 ** 2 / (n - 1) + v2 ** 2 / (n - 1))
print(f"  as two samples (Welch): gap {dd.mean():.4f}, SE {np.sqrt(v1 + v2):.4f}, t = {T:.3f}, p = {2 * t.sf(abs(T), df):.4f}")
T = dd.mean() / (dd.std(ddof=1) / np.sqrt(n))
print(f"  as pairs (paired t):    gap {dd.mean():.4f}, SE {dd.std(ddof=1) / np.sqrt(n):.4f}, t = {T:.3f}, p = {2 * t.sf(abs(T), n - 1):.4f}")

print("fresh test sets, 4,000 per size: how often each test finds the gap at 0.05")
print("  cases   separate cases, Welch   same cases, Welch   same cases, paired   paired, true gap rejected")
rng = np.random.default_rng(15)
for n in (100, 500, 2000):
    hit = np.zeros(4)
    for _ in range(4):
        I, J = rng.integers(0, N, (1000, n)), rng.integers(0, N, (1000, n))
        for k, (A, B) in enumerate(((loss_e[J], loss[I]), (loss_e[I], loss[I]))):
            v1, v2 = A.var(axis=1, ddof=1) / n, B.var(axis=1, ddof=1) / n
            T = (A.mean(axis=1) - B.mean(axis=1)) / np.sqrt(v1 + v2)
            df = (v1 + v2) ** 2 / (v1 ** 2 + v2 ** 2) * (n - 1)     # Welch's df, with equal sizes
            hit[k] += np.sum(2 * t.sf(np.abs(T), df) <= 0.05)
        D = d[I]
        se = D.std(axis=1, ddof=1) / np.sqrt(n)
        hit[2] += np.sum(2 * t.sf(np.abs(D.mean(axis=1) / se), n - 1) <= 0.05)
        hit[3] += np.sum(2 * t.sf(np.abs((D.mean(axis=1) - d.mean()) / se), n - 1) <= 0.05)
    r = hit / 4000
    print(f"{n:>7,} {r[0]:>23.4f} {r[1]:>19.4f} {r[2]:>20.4f} {r[3]:>27.4f}")`;

const codePairLib = `from scipy.stats import ttest_ind, ttest_rel, ttest_1samp
from sklearn.linear_model import LogisticRegression

early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[:200], y_train[:200])
rows = np.arange(N)
loss = -np.log(model.predict_proba(X_world)[rows, y_world])
loss_e = -np.log(early.predict_proba(X_world)[rows, y_world])
d = loss_e - loss
print(f"the world: mean loss {loss_e.mean():.5f} early, {loss.mean():.5f} the model, gap {d.mean():.5f}")
a, b, dd, n = loss_e[test], loss[test], d[test], test.size
print(f"your {n} cases: early {a.mean():.4f} (s {a.std(ddof=1):.4f}), model {b.mean():.4f} (s {b.std(ddof=1):.4f}),"
      f" correlation {np.corrcoef(a, b)[0, 1]:.4f}")
r = ttest_ind(a, b, equal_var=False)
print(f"  as two samples (Welch): gap {dd.mean():.4f}, SE {np.sqrt(a.var(ddof=1) / n + b.var(ddof=1) / n):.4f}, t = {r.statistic:.3f}, p = {r.pvalue:.4f}")
r = ttest_rel(a, b)                                        # the one-sample t on the differences
print(f"  as pairs (paired t):    gap {dd.mean():.4f}, SE {dd.std(ddof=1) / np.sqrt(n):.4f}, t = {r.statistic:.3f}, p = {r.pvalue:.4f}")

print("fresh test sets, 4,000 per size: how often each test finds the gap at 0.05")
print("  cases   separate cases, Welch   same cases, Welch   same cases, paired   paired, true gap rejected")
rng = np.random.default_rng(15)
for n in (100, 500, 2000):
    hit = np.zeros(4)
    for _ in range(4):
        I, J = rng.integers(0, N, (1000, n)), rng.integers(0, N, (1000, n))
        hit[0] += np.sum(ttest_ind(loss_e[J], loss[I], axis=1, equal_var=False).pvalue <= 0.05)
        hit[1] += np.sum(ttest_ind(loss_e[I], loss[I], axis=1, equal_var=False).pvalue <= 0.05)
        hit[2] += np.sum(ttest_rel(loss_e[I], loss[I], axis=1).pvalue <= 0.05)
        hit[3] += np.sum(ttest_1samp(d[I], d.mean(), axis=1).pvalue <= 0.05)
    r = hit / 4000
    print(f"{n:>7,} {r[0]:>23.4f} {r[1]:>19.4f} {r[2]:>20.4f} {r[3]:>27.4f}")`;

const outPair = `the world: mean loss 0.42981 early, 0.40327 the model, gap 0.02654
your 500 cases: early 0.4542 (s 0.7021), model 0.4307 (s 0.6519), correlation 0.9690
  as two samples (Welch): gap 0.0235, SE 0.0428, t = 0.549, p = 0.5834
  as pairs (paired t):    gap 0.0235, SE 0.0079, t = 2.989, p = 0.0029
fresh test sets, 4,000 per size: how often each test finds the gap at 0.05
  cases   separate cases, Welch   same cases, Welch   same cases, paired   paired, true gap rejected
    100                  0.0565              0.0000               0.3590                      0.0527
    500                  0.0995              0.0000               0.9265                      0.0503
  2,000                  0.2338              0.0003               1.0000                      0.0455`;
