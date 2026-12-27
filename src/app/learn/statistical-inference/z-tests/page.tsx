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
import ABTestLab from "@/components/labs/ABTestLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { ZTEST_PROBLEMS } from "@/content/inference/ztests";

const r = String.raw;
export const metadata = {
  title: "z-tests — Manifold",
  description:
    "One recipe, three tests: one proportion, one mean when the claim fixes the spread, and two proportions, the A/B test. Measured on a world with known truth: where the normal approximation fails a count, a library default that uses the wrong standard error, a calibration test that catches an over-confident model one time in two on 500 cases, an A/B test that sees a real 1.36-point gap 14% of the time on 1,000 cases per arm, and peeking, which turns 5% false alarms into 37%. Four worked examples, then thirteen problems with complete solutions.",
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

export default function ZTestsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>z-tests</>}
        intro={<>The exact test of the last page adds up a binomial term by term. On many cases the binomial is close to a
          normal curve, and the test collapses to one line: subtract what the claim predicts, divide by the standard
          error the claim implies, and read the tail off <M>{String.raw`\Phi`}</M>. This page builds the three z-tests,
          for one proportion, one mean and two proportions, and runs an A/B test of the model against the challenger,
          whose 1.36-point lead is real and surprisingly hard to see.</>}
      />

      <div className="lesson">
        <h2>One recipe</h2>
        <p>
          Every test on this page standardises an estimate. If the claim is true, the estimate has a known centre and a
          known spread, and on enough cases it is close to normal. So the distance from the centre, measured in
          standard errors, is close to a standard normal draw, and its tail is a p-value.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            A <strong>z-test</strong> computes
          </p>
          <MathBlock>{String.raw`z = \frac{\text{estimate} - \text{its value under } H_0}{\text{its standard error under } H_0}`}</MathBlock>
          <p>
            and reads the p-value from the standard normal: <M>{String.raw`2\Phi(-|z|)`}</M> two-sided, or one tail. The
            three common forms are
          </p>
          <MathBlock>{String.raw`\begin{gathered} \text{one proportion: } z = \frac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}, \\ \text{one mean, } \sigma \text{ known: } z = \frac{\bar x - \mu_0}{\sigma/\sqrt n}, \\ \text{two proportions, } H_0\colon p_1 = p_2{:}\quad z = \frac{\hat p_2 - \hat p_1}{\sqrt{\hat p(1-\hat p)\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}, \\ \text{with the pooled } \hat p = \frac{k_1 + k_2}{n_1 + n_2}. \end{gathered}`}</MathBlock>
          <p>
            Each is close to standard normal when the claim is true and the sample is large. For a proportion the usual
            rule is <M>{String.raw`np_0 \ge 10`}</M> and <M>{String.raw`n(1-p_0) \ge 10`}</M>.
          </p>
        </div>

        <p>
          The standard error is the one the claim implies, not the one the data suggest. That is the difference between
          Wilson&rsquo;s interval and the plug-in one on{" "}
          <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>an earlier page</Link>, and it matters
          as much inside a test.
        </p>

        <h2>One proportion: the count, approximated</h2>
        <p>
          The cell tests five claims against counts from your test set and a vendor&rsquo;s 20 cases, four ways: the
          exact test of the last page, the z-test with the standard error at the claim, the same with a continuity
          correction that shrinks the gap by half a step of <M>{String.raw`1/n`}</M> (problem 12), and the z-test with
          the standard error at <M>{String.raw`\hat p`}</M>.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeProp} withLibrary={codePropLib} />
        <CodeOutput label="output · both tabs print this">{outProp}</CodeOutput>

        <p>
          On your 500 cases all four agree to within 0.015 and all reject the claim 0.86. On fewer cases they part
          company. Your first 100 cases, 83 right, against the claim 0.90 sit at the edge of the rule,{" "}
          <M>{String.raw`n(1-p_0) = 10`}</M>, and the z-test reports 0.0196 where the exact test says 0.0412: half. The
          vendor&rsquo;s 16 of 20 against 0.95 is far outside the rule, with <M>{String.raw`n(1-p_0) = 1`}</M>, and the
          z-test&rsquo;s 0.0021 is fifteen times too small. The correction helps there (0.0103) but overshoots on 46 of 50
          (0.0518 against 0.0370). On small counts near an edge, use the exact test.
        </p>
        <p>
          The last column is the trap. With the standard error at <M>{String.raw`\hat p`}</M>, your first 20 cases, 19
          right, &ldquo;reject&rdquo; the claim 0.80 with p = 0.0021, while the exact test gives 0.1384, nowhere near
          significant. Near an edge <M>{String.raw`\hat p(1-\hat p)`}</M> is small, so the standard error shrinks exactly
          where the evidence is thinnest. When the data fall on the other side of the claim the error reverses: on 83 of
          100 the last column says 0.0624 and misses a real rejection. This is the default in statsmodels:{" "}
          <code>proportions_ztest(k, n, p0)</code> uses <M>{String.raw`\hat p`}</M>&rsquo;s variance unless you also pass{" "}
          <code>prop_var=p0</code>, and the library tab shows both.
        </p>

        <h2>One mean, when the claim fixes the spread</h2>
        <p>
          A proportion is the mean of 0s and 1s, and the claim fixes its spread:{" "}
          <M>{String.raw`\sigma = \sqrt{p_0(1-p_0)}`}</M>. That is why the test above needs nothing estimated and is a
          z-test rather than a t-test. Other claims fix a spread too. A <strong>calibrated</strong> model is right on each
          case with probability equal to its confidence <M>{String.raw`c_i`}</M>. If it is, the count of right answers{" "}
          <M>K</M> has mean <M>{String.raw`\sum c_i`}</M> and variance <M>{String.raw`\sum c_i(1-c_i)`}</M>, both known
          before a single label is read, and
        </p>
        <MathBlock>{String.raw`z = \frac{K - \sum_i c_i}{\sqrt{\sum_i c_i(1 - c_i)}}`}</MathBlock>
        <p>
          is a one-mean z-test: the mean of <M>{String.raw`\text{right}_i - c_i`}</M> against 0, with its spread given by
          the claim. The cell runs it for both models.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeCalib} />
        <CodeOutput>{outCalib}</CodeOutput>

        <p>
          The world knows both models are miscalibrated, in opposite directions. The model is under-confident: its
          average confidence is 0.819 against an accuracy of 0.843. The challenger is over-confident: 0.884 against 0.857.
          Your 500 cases catch neither, with p = 0.19 for both. Fresh test sets of 500 catch the model 32% of the time and
          the challenger 51%; 2,000 cases catch them 86% and 97% of the time. A model that passes a calibration test on a
          few hundred cases has not been shown to be calibrated.{" "}
          <Link href="/learn/evaluation/calibration" style={link}>The calibration page</Link> looks inside the average,
          bin by bin.
        </p>
        <p>
          When the claim does not fix the spread, as for a mean loss or a set of fold scores, it has to be estimated from
          the same data, and the statistic follows Student&rsquo;s t rather than the normal. That is{" "}
          <Link href="/learn/statistical-inference/t-tests" style={link}>the next page</Link>.
        </p>

        <h2>Two proportions: an A/B test</h2>
        <p>
          An A/B test sends each case at random to one of two versions, counts successes in each arm, and tests the
          claim that the two rates are equal. If they are, both arms estimate one rate, so the standard error uses the
          pooled <M>{String.raw`\hat p`}</M> (problem 7 compares the unpooled one). Here the two versions are the model
          and the challenger, each scored on its own fresh cases, and the truth is known: the challenger is right 1.36
          points more often. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>The challenger really is 1.36 points better. With 1,000 fresh cases in each arm, how often does a
            two-sided z-test at 0.05 detect it?</>}
          options={["About 95% of the time", "About half the time", "About one time in seven", "About 5% of the time, no better than an A/A test"]}
          nudge="Locked in. The row for 1,000 cases per arm answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeAB} withLibrary={codeABLib} />
        <CodeOutput label="output · both tabs print this">{outAB}</CodeOutput>

        <p>
          The single experiment shows the model at 0.858 and the challenger at 0.859: a real gap of 1.36 points came out
          as 0.1, and p = 0.95. Over 10,000 experiments the A/A column, with the model in both arms, rejects close to 5%
          at every size, so the test keeps its promise. The A/B column is the power: 14.5% at 1,000 cases per arm, 22% at
          2,000, 48% at 5,000 and 97% at 20,000. A 1.36-point gap needs about 5,000 cases per arm before even half the
          experiments see it, and 20,000 to see it nearly always.{" "}
          <Link href="/learn/statistical-inference/power-and-sample-size" style={link}>The power page</Link> works out
          such numbers in advance, and chapter 5 shows that scoring both
          models on the <em>same</em> cases does far better.
        </p>

        <h2>Looking early</h2>
        <p>
          A live A/B test collects its cases one at a time, and a dashboard shows the p-value as they arrive. Stopping
          the moment it dips below 0.05 feels efficient. The cell runs 10,000 A/A experiments of 2,000 cases per arm, in
          which there is nothing to find, and checks each one between 1 and 100 times, equally spaced, stopping at the
          first <M>{String.raw`p \le 0.05`}</M>. The same is done for the A/B pair.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codePeek} />
        <CodeOutput>{outPeek}</CodeOutput>

        <p>
          With one look, 5.1% of A/A experiments end in a false alarm. With two looks, 8.3%; with ten, 19%; with a hundred,
          37%. Every look is another chance for the z-statistic to wander past 1.96, and while neighbouring looks share
          most of their data (problem 11), each adds some chance of its own. With a look after every case the false-alarm
          rate climbs towards 1. The A/B column rises as well, but those extra detections were bought with exactly the
          same inflation. If you must look early, fix the looks in advance and make each one stricter, or use a method
          built for continuous monitoring.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start with A/A at 2,000 cases per arm and 10 looks, and run 100 experiments. Each line is one
            experiment&rsquo;s z as its cases come in, and a mint green dot marks a false alarm that stopped it. Compare the
            rejection tile with the one beside it, which judges the same experiments once, at the end. Then switch to 100
            looks, and to A/B at 20,000 cases per arm.</>}
          insight={<>Over 20,000 A/A experiments at 2,000 cases per arm, one look rejects 5.1%, ten looks 19.6% and a
            hundred looks 37.9%. Each look on its own rejects about 5%, but early looks share the fewest cases with
            one another, so they add the most fresh chances: about half of all the false alarms come in the first tenth
            of an experiment. A/B at 20,000 per arm finds the gap 96.9% of the time with a single look, so peeking adds
            little there, and it inflates the A/A rate just as much.</>}
        >
          <ABTestLab />
        </LabFrame>

        <Callout color={MINT} title="An old warning about peeking">
          <p style={{ marginBottom: 0 }}>
            In 1969 Armitage, McPherson and Rowe showed that repeated significance tests on accumulating data raise the
            false-positive rate with every look, and that with unlimited looks a true null hypothesis is eventually
            rejected for certain. Clinical trials answered with group-sequential designs: a small number of interim looks
            fixed in advance, each at a stricter level. Pocock&rsquo;s 1977 design used one constant level for every look;
            O&rsquo;Brien and Fleming&rsquo;s, in 1979, made the early looks very strict and the last nearly ordinary.
            Online experimentation met the same problem at a far larger scale, and in 2017 Johari and colleagues
            described p-values that stay valid however often they are checked.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="-2.333, 0.0196"
          title="A hundred cases against 0.90"
          technique="standardise with the standard error the claim implies, and check the rule before trusting Φ"
          given={<>Your first 100 cases score 83. Test the claim that the accuracy is 0.90 with the one-proportion
            z-test, two-sided.</>}
          read={<>A proportion against a fixed claim. The claim gives the spread, so nothing has to be estimated, but{" "}
            <M>{String.raw`n(1-p_0) = 10`}</M> is right at the edge of the rule.</>}
          plan={<>Standard error at 0.90, then <M>z</M>, then <M>{String.raw`2\Phi(-|z|)`}</M>.</>}
          steps={[
            { do: <>Suppose the claim is true: 0.90. Then the score on 100 cases has the standard error</>, math: r`\sqrt{\frac{0.9 \cdot 0.1}{100}} = 0.03` },
            { do: <>How many of them is the observed 0.83 away from the claim?</>, math: r`z = \frac{0.83 - 0.90}{0.03} = -2.333` },
            { do: <>Look up both tails.</>, math: r`p = 2\,\Phi(-2.333) = 0.0196`, why: <>That’s below 0.05. The claim is rejected.</> },
          ]}
          answer={<><M>{String.raw`z = -2.333`}</M>, p = 0.0196. The claim is rejected.</>}
          check={<>The exact test, in the cell, gives 0.0412. It also rejects, but the z-test has halved the p-value: at
            the edge of the rule the approximation is rough.</>}
          trap={<>Using <M>{String.raw`\hat p`}</M>&rsquo;s standard error, <M>{String.raw`\sqrt{0.83 \times 0.17/100} = 0.0376`}</M>.
            That gives <M>{String.raw`z = -1.864`}</M> and p = 0.0623: not rejected. Same data, opposite verdict.</>}
        />

        <Worked
          n={2}
          verify="0.85, 0.00505, 2.772, 0.0056"
          title="An A/B test by hand"
          technique="under H₀ both arms estimate one rate: pool them, then let the variances add"
          given={<>Version A gets 8,430 successes from 10,000 users; version B gets 8,570 from 10,000. Test the claim that
            the two rates are equal.</>}
          read={<>Two independent proportions. If the claim is true, one rate produced both counts, and the best estimate
            of it uses all 20,000 users.</>}
          plan={<>Pool, compute the standard error of the difference, then <M>z</M> and the two-sided p.</>}
          steps={[
            { do: <>Find the two rates.</>, math: r`\frac{8430}{10\,000} = 0.843, \qquad \frac{8570}{10\,000} = 0.857` },
            { do: <>If the claim is true, both versions have the same rate. The best estimate of it uses all users.</>, math: r`\hat p = \frac{8430 + 8570}{20\,000} = 0.85` },
            { do: <>The standard error of the difference:</>, math: r`\sqrt{0.85 \cdot 0.15 \cdot \left(\frac{1}{10\,000} + \frac{1}{10\,000}\right)} = 0.00505` },
            { do: <>Divide the difference by it.</>, math: r`z = \frac{0.857 - 0.843}{0.00505} = 2.772` },
            { do: <>Look up both tails.</>, math: r`p = 2\,\Phi(-2.772) = 0.0056`, why: <>So few that B is very likely better.</> },
          ]}
          answer={<>z = 2.772, p = 0.0056. B&rsquo;s higher rate is unlikely to be luck.</>}
          check={<>The unpooled standard error,{" "}
            <M>{String.raw`\sqrt{0.843 \times 0.157/10^4 + 0.857 \times 0.143/10^4}`}</M>, is also 0.00505: with large,
            equal arms the choice is invisible.</>}
          trap={<>Adding the two standard errors, <M>{String.raw`0.00364 + 0.00350 = 0.00714`}</M>, gives z = 1.96 and
            p = 0.050, on the line. Variances add; standard errors do not.</>}
        />

        <Worked
          n={3}
          verify="-1.296, 0.1951"
          title="Is the challenger over-confident?"
          technique="a calibration claim fixes both the mean and the variance of the count: Σc and Σc(1 − c)"
          given={<>On your 500 cases the challenger&rsquo;s confidences add up to 439.86, and the values{" "}
            <M>{String.raw`c(1-c)`}</M> add up to 46.76. It gets 431 right. Test the claim that it is calibrated.</>}
          read={<>A one-mean z-test with the spread supplied by the claim: each case is its own coin with its own
            probability.</>}
          plan={<>Standard deviation from the summed variances, then <M>z</M> and the two-sided p.</>}
          steps={[
            { do: <>If the challenger is calibrated, its confidences tell you how many right answers to expect: 439.86.</> },
            { do: <>Every case is its own coin, and has the variance <M>{r`c(1 - c)`}</M>. For independent cases the variances add up to 46.76.</>, math: r`\sqrt{46.76} = 6.838` },
            { do: <>How far are the 431 from what you’d expect?</>, math: r`z = \frac{431 - 439.86}{6.838} = -1.296` },
            { do: <>Look up both tails.</>, math: r`p = 2\,\Phi(-1.296) = 0.1951`, why: <>Nine fewer than promised. That happens easily by chance, so calibration isn’t rejected.</> },
          ]}
          answer={<>z = &minus;1.296, p = 0.1951. Calibration is not rejected.</>}
          check={<>The world says the challenger <em>is</em> over-confident, 0.884 promised against 0.857 delivered, and
            fresh test sets of 500 catch it 51% of the time. Yours did not. &ldquo;Not rejected&rdquo; is not
            &ldquo;calibrated&rdquo;.</>}
          trap={<>Using the binomial variance at the average confidence, <M>{String.raw`500 \times 0.8797 \times 0.1203 = 52.90`}</M>,
            which gives <M>{String.raw`z = -1.218`}</M>. Mixed confidences have less spread than one average rate
            (problem 13).</>}
        />

        <Worked
          n={4}
          verify="0.00918, 1.307, 0.1913"
          title="A z from a reported interval"
          technique="a 95% interval's half-width is 1.96 standard errors: recover the SE, then standardise"
          given={<>A paper reports an accuracy of 0.912 with a 95% interval of 0.894 to 0.930, and says the model beats a
            baseline of 0.90. Test that.</>}
          read={<>The interval carries the standard error. The question is how many of them separate 0.912 from 0.90.</>}
          plan={<>Half-width divided by 1.96, then <M>z</M> and the two-sided p.</>}
          steps={[
            { do: <>The interval hides the standard error. Its whole width is twice 1.96 standard errors.</>, math: r`\text{SE} = \frac{0.930 - 0.894}{2 \cdot 1.96} = 0.00918` },
            { do: <>How many of them is 0.912 above the baseline?</>, math: r`z = \frac{0.912 - 0.90}{0.00918} = 1.307` },
            { do: <>Look up both tails.</>, math: r`p = 2\,\Phi(-1.307) = 0.1913`, why: <>The data don’t show that the model beats the baseline.</> },
          ]}
          answer={<>z = 1.307, p = 0.1913. The data do not show that the model beats the baseline.</>}
          check={<>0.90 lies inside the 95% interval, so the p-value had to exceed 0.05. The interval already said
            so.</>}
          trap={<>Dividing by the half-width instead of the standard error: z = 0.012/0.018 = 0.667, too small by a
            factor of 1.96.</>}
        />

        <Practice
          problems={ZTEST_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Two-sided p-values are <M>{String.raw`2\Phi(-|z|)`}</M>, 1.96 is the
            two-sided 5% point, and the two-proportion test pools unless a problem says otherwise. The third band has
            progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Variances of independent estimates add.</strong> For a fixed total,{" "}
            <M>{String.raw`1/n_1 + 1/n_2`}</M> is smallest with equal arms, so a lopsided split costs precision.
          </li>
          <li>
            <strong>A later look contains the earlier one.</strong> Writing the statistic at the end as a sum of
            independent halves gives the correlation between looks, and shows why peeking inflates false alarms by less
            than independent tries would.
          </li>
          <li>
            <strong>A count is a bar of width <M>{String.raw`1/n`}</M>.</strong> Measuring to the bar&rsquo;s near edge is
            the continuity correction, and it cannot rescue a count too small for any normal curve.
          </li>
          <li>
            <strong><M>{String.raw`c(1-c)`}</M> is concave.</strong> So <M>{String.raw`\sum c_i(1-c_i) \le n\bar c(1-\bar c)`}</M>,
            and the gap is <M>n</M> times the variance of the confidences.
          </li>
        </ul>

        <Proof title="why each z is close to standard normal when the claim is true, why the two-proportion test pools, and why repeated looks are correlated">
          <p>
            <strong>The normal limit.</strong> A count <M>K</M> of <M>n</M> independent cases, each right with
            probability <M>{String.raw`p_0`}</M>, has mean <M>{String.raw`np_0`}</M> and variance{" "}
            <M>{String.raw`np_0(1-p_0)`}</M>, and the central limit theorem gives
          </p>
          <MathBlock>{String.raw`\frac{K - np_0}{\sqrt{np_0(1-p_0)}} = \frac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}} \;\longrightarrow\; N(0, 1).`}</MathBlock>
          <p>
            For the calibration count the cases have different probabilities. The terms{" "}
            <M>{String.raw`\text{right}_i - c_i`}</M> are independent, have mean 0 under the claim, and lie between
            &minus;1 and 1. Bounded terms satisfy Lyapunov&rsquo;s condition whenever{" "}
            <M>{String.raw`\sum c_i(1-c_i) \to \infty`}</M>, so the standardised sum again tends to <M>N(0, 1)</M>.
          </p>
          <p>
            <strong>Pooling.</strong> For independent arms,{" "}
            <M>{String.raw`\operatorname{Var}(\hat p_2 - \hat p_1) = p_1(1-p_1)/n_1 + p_2(1-p_2)/n_2`}</M>. Under{" "}
            <M>{String.raw`H_0\colon p_1 = p_2 = p`}</M> this is <M>{String.raw`p(1-p)(1/n_1 + 1/n_2)`}</M>, and the pooled{" "}
            <M>{String.raw`\hat p`}</M> estimates the common <M>p</M> from every case. It converges to <M>p</M>, so
            replacing <M>p</M> by <M>{String.raw`\hat p`}</M> leaves the limit standard normal (Slutsky&rsquo;s lemma).
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Looks.</strong> Let <M>{String.raw`S_m`}</M> be a sum of <M>m</M> independent terms of variance{" "}
            <M>{String.raw`\sigma^2`}</M> and mean 0, and <M>{String.raw`Z_m = S_m/(\sigma\sqrt m)`}</M>. For{" "}
            <M>{String.raw`m < n`}</M>, <M>{String.raw`S_n = S_m + (S_n - S_m)`}</M> with the two parts independent, so{" "}
            <M>{String.raw`\operatorname{Cov}(S_m, S_n) = m\sigma^2`}</M> and
          </p>
          <MathBlock>{String.raw`\operatorname{corr}(Z_m, Z_n) = \frac{m\sigma^2}{\sigma\sqrt m \cdot \sigma\sqrt n} = \sqrt{\frac{m}{n}}.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Looks close together are highly correlated, and looks far apart almost independent, so each new look adds
            some fresh chance of crossing. By the law of the iterated logarithm, <M>{String.raw`|Z_n|`}</M> exceeds any
            fixed boundary infinitely often as <M>n</M> grows, which is why unlimited looking rejects a true claim with
            probability 1.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every claim on this page fixed the spread. When it does not, as for a mean loss, a set of fold scores or a
            latency, the spread has to be estimated from the same data, and the statistic follows Student&rsquo;s t.{" "}
            <Link href="/learn/statistical-inference/t-tests" style={link}>The next page</Link> builds the one-sample,
            two-sample and paired t-tests, and shows why pairing buys power.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The logic of a test", href: "/learn/statistical-inference/the-logic-of-a-test" },
            { label: "The standard normal and z-scores", href: "/learn/statistical-inference/the-standard-normal" },
            { label: "An interval for an accuracy", href: "/learn/statistical-inference/accuracy-intervals" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Calibration: is 0.8 really 80%?", href: "/learn/evaluation/calibration" },
            { label: "Statistical significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/the-logic-of-a-test", label: "The logic of a test" }}
          next={{ href: "/learn/statistical-inference/t-tests", label: "t-tests" }}
        />
      </div>
    </article>
  );
}

const codeProp = `from math import lgamma, log, exp, sqrt
from statistics import NormalDist

Phi = NormalDist().cdf

def pmf(j, n, p):
    return exp(lgamma(n + 1) - lgamma(j + 1) - lgamma(n - j + 1) + j * log(p) + (n - j) * log(1 - p))

def exact_p(k, n, p0):                   # the last page's exact test
    below = sum(pmf(j, n, p0) for j in range(0, k + 1))
    above = sum(pmf(j, n, p0) for j in range(k, n + 1))
    return min(1.0, 2 * min(below, above))

def z_p(k, n, p0, se_at, shrink=0.0):    # two-sided z-test, the standard error worked out at se_at
    gap = max(0.0, abs(k / n - p0) - shrink)
    se = sqrt(se_at * (1 - se_at) / n)
    return 2 * (1 - Phi(gap / se)) if se > 0 else 0.0

rows = [("a vendor's 20 cases", 16, 20, 0.95)]
for n, p0 in ((20, 0.80), (50, 0.80), (100, 0.90), (500, 0.86)):
    rows.append((f"your first {n} cases", int(right[test[:n]].sum()), n, p0))
print("                          count     claim   exact   SE at claim   corrected   SE at p-hat")
for label, k, n, p0 in rows:
    print(f"{label:<22} {k:>4} of {n:<4} {p0:>5.2f} {exact_p(k, n, p0):>7.4f} {z_p(k, n, p0, p0):>13.4f}"
          f" {z_p(k, n, p0, p0, 0.5 / n):>11.4f} {z_p(k, n, p0, k / n):>13.4f}")`;

const codePropLib = `from scipy.stats import binom, norm
from statsmodels.stats.proportion import proportions_ztest

rows = [("a vendor's 20 cases", 16, 20, 0.95)]
for n, p0 in ((20, 0.80), (50, 0.80), (100, 0.90), (500, 0.86)):
    rows.append((f"your first {n} cases", int(right[test[:n]].sum()), n, p0))
print("                          count     claim   exact   SE at claim   corrected   SE at p-hat")
for label, k, n, p0 in rows:
    exact = min(1, 2 * min(binom.cdf(k, n, p0), binom.sf(k - 1, n, p0)))
    at_claim = proportions_ztest(k, n, p0, prop_var=p0)[1]      # the variance the claim implies
    at_phat = proportions_ztest(k, n, p0)[1]                    # the default: the variance at p-hat
    corrected = 2 * norm.sf(max(0, abs(k / n - p0) - 0.5 / n) / np.sqrt(p0 * (1 - p0) / n))
    print(f"{label:<22} {k:>4} of {n:<4} {p0:>5.2f} {exact:>7.4f} {at_claim:>13.4f} {corrected:>11.4f} {at_phat:>13.4f}")`;

const outProp = `                          count     claim   exact   SE at claim   corrected   SE at p-hat
a vendor's 20 cases      16 of 20    0.95  0.0318        0.0021      0.0103        0.0935
your first 20 cases      19 of 20    0.80  0.1384        0.0935      0.1623        0.0021
your first 50 cases      46 of 50    0.80  0.0370        0.0339      0.0518        0.0018
your first 100 cases     83 of 100   0.90  0.0412        0.0196      0.0303        0.0624
your first 500 cases    412 of 500   0.86  0.0279        0.0203      0.0241        0.0345`;

const codeCalib = `from statistics import NormalDist

Phi = NormalDist().cdf
rng = np.random.default_rng(3)
for name, clf, r in (("the model", model, right), ("the challenger", challenger, right_c)):
    c = clf.predict_proba(X_world).max(axis=1)          # how sure it is of the class it predicts
    print(f"{name}: right on {r.mean():.5f} of the world, average confidence {c.mean():.5f}")
    k, expected, var = r[test].sum(), c[test].sum(), (c[test] * (1 - c[test])).sum()
    z = (k - expected) / np.sqrt(var)
    print(f"  your 500 cases: {k} right, {expected:.2f} expected if calibrated, sd {np.sqrt(var):.2f},"
          f" z = {z:.3f}, p = {2 * (1 - Phi(abs(z))):.4f}")
    rates = []
    for n in (100, 500, 2000):
        rejected = 0
        for _ in range(10):                             # 10,000 fresh test sets, a thousand at a time
            idx = rng.integers(0, N, (1000, n))
            z = (r[idx].sum(axis=1) - c[idx].sum(axis=1)) / np.sqrt((c[idx] * (1 - c[idx])).sum(axis=1))
            rejected += np.sum(np.abs(z) >= 1.96)
        rates.append(f"{n:,} cases {rejected / 10000:.3f}")
    print("  fresh test sets that reject calibration at 0.05: " + ", ".join(rates))`;

const outCalib = `the model: right on 0.84293 of the world, average confidence 0.81902
  your 500 cases: 412 right, 401.16 expected if calibrated, sd 8.23, z = 1.316, p = 0.1881
  fresh test sets that reject calibration at 0.05: 100 cases 0.096, 500 cases 0.324, 2,000 cases 0.859
the challenger: right on 0.85656 of the world, average confidence 0.88419
  your 500 cases: 431 right, 439.86 expected if calibrated, sd 6.84, z = -1.296, p = 0.1950
  fresh test sets that reject calibration at 0.05: 100 cases 0.179, 500 cases 0.512, 2,000 cases 0.974`;

const codeAB = `from math import sqrt
from statistics import NormalDist

Phi = NormalDist().cdf

def ab_test(kA, nA, kB, nB):             # the pooled two-proportion z-test
    pool = (kA + kB) / (nA + nB)
    se = sqrt(pool * (1 - pool) * (1 / nA + 1 / nB))
    z = (kB / nB - kA / nA) / se
    return z, 2 * (1 - Phi(abs(z)))

rng = np.random.default_rng(12)
a = right[rng.integers(0, N, 1000)]      # 1,000 fresh cases go to the model
b = right_c[rng.integers(0, N, 1000)]    # 1,000 other fresh cases go to the challenger
z, p = ab_test(int(a.sum()), 1000, int(b.sum()), 1000)
print(f"one A/B test, 1,000 cases per arm: model {a.mean():.3f}, challenger {b.mean():.3f}, z = {z:.3f}, p = {p:.4f}")
print("cases per arm   A/A rejects   A/B rejects   (10,000 experiments each)")
pA, pB = right.mean(), right_c.mean()
for n in (500, 1000, 2000, 5000, 20000):
    # the number right among n fresh cases is binomial at the world's rate
    kA, kA2, kB = rng.binomial(n, pA, 10000), rng.binomial(n, pA, 10000), rng.binomial(n, pB, 10000)
    rates = []
    for kX in (kA2, kB):                 # A/A: the model in both arms; A/B: the challenger in the second
        pool = (kA + kX) / (2 * n)
        z = (kX - kA) / n / np.sqrt(pool * (1 - pool) * 2 / n)
        rates.append(np.mean(np.abs(z) >= 1.96))
    print(f"{n:>13,} {rates[0]:>13.4f} {rates[1]:>13.4f}")`;

const codeABLib = `from statsmodels.stats.proportion import proportions_ztest

rng = np.random.default_rng(12)
a = right[rng.integers(0, N, 1000)]
b = right_c[rng.integers(0, N, 1000)]
z, p = proportions_ztest([b.sum(), a.sum()], [1000, 1000])        # pools by default
print(f"one A/B test, 1,000 cases per arm: model {a.mean():.3f}, challenger {b.mean():.3f}, z = {z:.3f}, p = {p:.4f}")
print("cases per arm   A/A rejects   A/B rejects   (10,000 experiments each)")
pA, pB = right.mean(), right_c.mean()
for n in (500, 1000, 2000, 5000, 20000):
    kA, kA2, kB = rng.binomial(n, pA, 10000), rng.binomial(n, pA, 10000), rng.binomial(n, pB, 10000)
    rates = []
    for kX in (kA2, kB):
        pool = (kA + kX) / (2 * n)
        z = (kX - kA) / n / np.sqrt(pool * (1 - pool) * 2 / n)
        rates.append(np.mean(np.abs(z) >= 1.96))
    print(f"{n:>13,} {rates[0]:>13.4f} {rates[1]:>13.4f}")`;

const outAB = `one A/B test, 1,000 cases per arm: model 0.858, challenger 0.859, z = 0.064, p = 0.9488
cases per arm   A/A rejects   A/B rejects   (10,000 experiments each)
          500        0.0479        0.0847
        1,000        0.0458        0.1450
        2,000        0.0491        0.2222
        5,000        0.0542        0.4769
       20,000        0.0488        0.9685`;

const codePeek = `rng = np.random.default_rng(13)
reps, n, checks = 10000, 2000, 100       # 10,000 experiments of 2,000 cases per arm; z after every 20 cases
pA, pB = right.mean(), right_c.mean()
seen = {}
for arms, qB in (("A/A", pA), ("A/B", pB)):
    kA = rng.binomial(n // checks, pA, (reps, checks)).cumsum(axis=1)
    kB = rng.binomial(n // checks, qB, (reps, checks)).cumsum(axis=1)
    m = (n // checks) * np.arange(1, checks + 1)
    pool = (kA + kB) / (2 * m)
    se = np.sqrt(pool * (1 - pool) * 2 / m)
    z = np.divide((kB - kA) / m, se, out=np.zeros(se.shape), where=se > 0)
    for looks in (1, 2, 5, 10, 20, 50, 100):
        at = np.arange(checks // looks - 1, checks, checks // looks)   # equally spaced, the last at the end
        seen[arms, looks] = np.mean((np.abs(z[:, at]) >= 1.96).any(axis=1))
print("looks   A/A: ever p <= 0.05   A/B: ever p <= 0.05")
for looks in (1, 2, 5, 10, 20, 50, 100):
    print(f"{looks:>5} {seen['A/A', looks]:>21.4f} {seen['A/B', looks]:>21.4f}")`;

const outPeek = `looks   A/A: ever p <= 0.05   A/B: ever p <= 0.05
    1                0.0507                0.2182
    2                0.0831                0.2602
    5                0.1379                0.3294
   10                0.1900                0.3820
   20                0.2430                0.4322
   50                0.3174                0.4928
  100                0.3707                0.5349`;
