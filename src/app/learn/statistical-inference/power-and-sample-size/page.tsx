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
import PowerLab from "@/components/labs/PowerLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { POWER_PROBLEMS } from "@/content/inference/power";

const r = String.raw;
export const metadata = {
  title: "Power and sample size — Manifold",
  description:
    "The chance a test finds a gap that is really there, and the number of cases a gap needs. Measured on a world with known truth: the classes' real 4.84-point gap in error rate, found 32% of the time on 500 cases and needing 1,771 for 80%; the challenger's 1.36-point lead, needing 21,575; the earlier pages' measured rates predicted without drawing a test set; and the significant results of a weak test, which report a gap four times the truth. Four worked examples, then thirteen problems with complete solutions.",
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

export default function PowerPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Power and sample size</>}
        intro={<>A test that does not reject has not shown that nothing is there. Your 500 cases missed a real gap between
          the classes, and what that means depends on how often 500 cases would have found it. This page computes that
          chance, the test&rsquo;s power, before any data arrive, and turns it round into the number of cases a gap needs.
          On the world it predicts every rate the last four pages measured by drawing test sets, and it shows what a
          significant result from a weak test is worth: less than it looks.</>}
      />

      <div className="lesson">
        <h2>Two curves, one cut-off</h2>
        <p>
          Every test in this chapter has the same shape. Its statistic, standardised to <M>z</M>, has a curve for the
          case where there is no gap: centred at 0 with spread 1. The cut-offs <M>{String.raw`\pm 1.96`}</M> are read off
          that curve alone, so that it lands beyond them 5% of the time. If a gap <M>{String.raw`\delta`}</M> is really
          there, the estimate is centred at <M>{String.raw`\delta`}</M> instead of 0, and <M>z</M> at{" "}
          <M>{String.raw`\delta/\text{SE}`}</M>: the same curve, slid along by the number of standard errors the gap is
          worth. The cut-offs do not move with it. Power is the share of the slid curve that lies beyond them.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>Power</strong> is the chance that a test rejects when a gap <M>{String.raw`\delta`}</M> is real:{" "}
            <M>{String.raw`1 - \beta`}</M>, where <M>{String.raw`\beta`}</M> is the chance of a type II error. For a
            two-sided z-test whose estimate has standard error SE,
          </p>
          <MathBlock>{String.raw`1 - \beta = \Phi\Big(\frac{\delta}{\text{SE}} - z_{\alpha/2}\Big) + \Phi\Big(-\frac{\delta}{\text{SE}} - z_{\alpha/2}\Big),`}</MathBlock>
          <p>
            and the second term is negligible once the power is worth having. With{" "}
            <M>{String.raw`\text{SE} = \sigma/\sqrt n`}</M>, solving for <M>n</M> gives
          </p>
          <MathBlock>{String.raw`\begin{gathered} n = \frac{(z_{\alpha/2} + z_\beta)^2\,\sigma^2}{\delta^2}, \\ (1.96 + 0.8416)^2 = 7.849 \text{ for 80\% power at } \alpha = 0.05. \end{gathered}`}</MathBlock>
          <p>
            When the claim fixes one spread <M>{String.raw`\sigma_0`}</M> for the cut-off and the truth has another,{" "}
            <M>{String.raw`\sigma_1`}</M>, the numerator becomes <M>{String.raw`(z_{\alpha/2}\sigma_0 + z_\beta\sigma_1)^2`}</M>.
            Round <M>n</M> up.
          </p>
        </div>

        <p>
          Four things set the power, and the formula shows each. The gap enters squared, so halving it quadruples the cases
          it needs. The spread and the number of cases enter only through the standard error, so anything that cuts the
          noise is worth as much as more cases. And the level moves the cut-off while leaving both curves where they are:
          a stricter <M>{String.raw`\alpha`}</M> buys fewer false alarms with more misses, and only more cases lower both at
          once.
        </p>

        <h2>The gap your test set missed</h2>
        <p>
          <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>The chi-squared page</Link> found that
          the model is wrong on 18.1% of class 0 and 13.3% of class 1 in the world, a real gap of 4.84 points, and that
          your 500 cases could not show it (p = 0.32). It could not say whether 500 cases ever stood much of a chance. The
          cell works that out for three real gaps in the world: the classes&rsquo;, the claim of 86% accuracy from{" "}
          <Link href="/learn/statistical-inference/the-logic-of-a-test" style={link}>the logic of a test</Link>, which is
          1.71 points too high, and the challenger&rsquo;s lead over the model on separate cases. Then it draws test sets
          to check the formula. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>How many cases would a test set need to find the classes&rsquo; 4.84-point gap in error rate four times
            in five, with a two-sided test at 0.05?</>}
          options={["About 600", "About 1,800", "About 5,000", "About 20,000"]}
          nudge="Locked in. The cell's first row answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · from scratch, then with a library">{`${outOne}\n\n${outOneLib}`}</CodeOutput>

        <p>
          On 500 cases the test finds the classes&rsquo; gap 32% of the time. Two test sets in three would have missed it,
          as yours did; its p = 0.32 was the likely outcome, not evidence that the gap is small. Finding it 80% of the time
          takes 1,771 cases, and 90% takes 2,369. The test sets drawn from the world land on the formula: 0.322 against
          0.318 at 500 cases, 0.847 against 0.846 at 2,000.
        </p>
        <p>
          The challenger&rsquo;s lead, 1.36 points, is a little over a quarter of the classes&rsquo; gap, and it needs
          21,575 cases, twelve times as many. The{" "}
          <Link href="/learn/statistical-inference/z-tests" style={link}>z-tests page</Link> ran this comparison with
          5,000 cases per arm and found the lead in 48% of its experiments; the formula says 47.9% before a single
          experiment is run. The claim of 86% is wrong by 1.71 points and needs 3,339 cases. That is fewer partly because
          its gap is larger and partly because it estimates one rate, not two: with two arms of <M>n/2</M> cases each, the
          gap between two rates has four times the variance of one rate measured on all <M>n</M>. Its drawn test sets fall
          a little short of the formula on small sizes (0.195 against 0.208 at 500), because a count moves in whole steps
          and the formula pretends it does not.
        </p>
        <p>
          statsmodels&rsquo; calculator works on Cohen&rsquo;s <M>h</M>, the gap between the arcsine square roots of the
          two rates, a scale on which a proportion&rsquo;s spread no longer depends on the rate. Its answers differ from the
          formula&rsquo;s by up to 2% (3,405 against 3,339 for the claim), which is how much power calculators disagree
          in general. A sample size is an estimate built on guessed rates: round it up, and leave a margin.
        </p>

        <h2>Every test has a power curve</h2>
        <p>
          The picture carries over to every test in this chapter; only the slid curve changes. For a t-test the statistic
          under a real gap follows a <strong>noncentral t</strong>, centred near <M>{String.raw`\delta\sqrt n/\sigma`}</M>.
          For a chi-squared test it follows a <strong>noncentral chi-squared</strong> with the <M>{String.raw`\lambda`}</M>{" "}
          that problem 13 on the chi-squared page introduced, whose mean is the degrees of freedom plus{" "}
          <M>{String.raw`\lambda`}</M>. On one degree of freedom it is exactly <M>{String.raw`(Z + \sqrt\lambda)^2`}</M>, the
          z-test squared, so 80% power needs <M>{String.raw`\lambda = 7.849`}</M> there. The cell computes both for tests
          that earlier pages measured only by drawing test sets.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · both tabs print this">{outTwo}</CodeOutput>

        <p>
          The paired t-test of the early model&rsquo;s extra loss has power 0.938 at 500 cases; the{" "}
          <Link href="/learn/statistical-inference/t-tests" style={link}>t-tests page</Link> drew test sets and found the
          gap 93% of the time. It needs 322 cases for 80%, where the same gap scored on separate cases would need about
          thirty times as many. The slicing test reproduces the chi-squared page&rsquo;s lab without drawing a single test
          set: feature 0 in halves 0.201 (the lab found 20.1%), in twentieths 0.866 (86.6%); feature 3 best seen in five
          slices, feature 2 in twenty. Feature 0 in fifths comes out at 0.968 against the lab&rsquo;s 97.7%; with a
          noncentrality this large the approximation is a point off. The last column turns every row into a plan: halves
          need 3,148 cases to see feature 0&rsquo;s rise and fall, fifths need 291.
        </p>

        <h2>What a significant result from a weak test is worth</h2>
        <p>
          Low power is usually counted as the chance of missing a real gap. It has a second cost, which shows when you
          look only at the experiments that do reject. A test with 9% power rejects only when chance has stretched the
          observed gap past the cut-off, so the gaps it reports are the stretched ones. The cell runs the challenger
          comparison many times at each size and averages the gap over the significant experiments only.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeThree} />
        <CodeOutput>{outThree}</CodeOutput>

        <p>
          On 1,000 cases the comparison rejects 9.1% of the time, and the experiments that reject report an average gap of
          5.46 points, four times the true 1.36; 5.3% of them have the model ahead, the wrong way round. On 200 cases the
          significant ones overstate the gap more than eightfold and a fifth point the wrong way. At 48% power (10,000
          cases) they still overstate it by 44%, and only near full power does the excess vanish. The normal-theory
          columns, derived in the proof, match the draws. So a striking gap from a small test set deserves a second test
          set before a decision: if the test was weak, its significant results are mostly flukes of size, and the larger
          the gap reported, the likelier that is.
        </p>
        <p>
          One habit to avoid. After a test fails to reject, some reports compute its &ldquo;observed power&rdquo;: the power
          it would have if the true gap equalled the observed one. The cell&rsquo;s last line shows it is a function of the
          p-value and nothing else, 0.50 at p = 0.05 and 0.17 at p = 0.32, so it adds nothing to the p-value, and it is
          below one half whenever the test does not reject (problem 12). Power belongs to a gap chosen in advance, the
          smallest one that would matter. After the data are in, report the confidence interval, which shows which gaps
          the data rule out and which they leave open.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start with the classes&rsquo; gap at 500 cases and draw 1,000 test sets: about a third reject. Move to
            2,000 cases and watch the solid curve slide past the cut-off. Switch to the challenger, whose gap is a little
            over a quarter the size, and find the size that reaches the dashed 80% line; at 1,000 cases, read the gap the
            rejected experiments report. Then change the level: the cut-offs move, the curves stay put.</>}
          insight={<>Over 20,000 test sets at each size, the classes&rsquo; gap is found 31% of the time on 500 cases and
            85% on 2,000, close to the formula&rsquo;s 32% and 85%. The challenger&rsquo;s lead needs 21,575 cases for 80%:
            the cases a gap needs grow with the square of one over the gap. Lowering the level from 0.05 to 0.01 cuts the
            classes&rsquo; power at 500 cases from 31% to 13%. And on 1,000 cases the challenger experiments that reject
            report a gap four times the truth, 6% of them with the wrong sign; on 100 cases, twelve times the truth, and
            almost a third the wrong way round.</>}
        >
          <PowerLab />
        </LabFrame>

        <Callout color={MINT} title="Cohen's survey, Lehr's sixteen and the second cost">
          <p style={{ marginBottom: 0 }}>
            Neyman and Pearson&rsquo;s papers of 1928 to 1933 gave every test a second error, and the chance of avoiding it
            came to be called the test&rsquo;s power. For decades few people computed it. In 1962 Jacob Cohen went through
            a year of a psychology journal and estimated that its studies had about an even chance of detecting an effect
            of medium size and about one in five for a small one. His 1969 book proposed 80% as a default, on the view that
            missing a real effect is about a quarter as bad as a false alarm: 0.20 against 0.05. Robert Lehr&rsquo;s rule of
            thumb from 1992, <M>{String.raw`16\sigma^2/\delta^2`}</M> cases in each of two groups, is the formula above with{" "}
            <M>{String.raw`2 \times 7.849`}</M> rounded up. In 2014 Andrew Gelman and John Carlin named the second cost:
            type S errors, significant results with the wrong sign, and type M errors, significant results of the wrong
            size.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.0638, 0.318, 887, 1774"
          title="Did your test set ever stand a chance?"
          technique="the cut-off comes from the no-gap curve, the chance of passing it from the curve the gap gives"
          given={<>In the world the model is wrong on 18.13% of class 0 and 13.29% of class 1, 15.71% overall. A test set of
            500 cases holds about 250 of each class. How often does a two-sided z-test at 0.05 find the gap? How many cases
            would find it 80% of the time?</>}
          read={<>A power calculation for the pooled two-proportion test, then the same calculation run backwards for{" "}
            <M>n</M>.</>}
          plan={<>The cut-off on the gap scale from the pooled spread; the observed gap spreads with each class&rsquo;s
            own rate. Then <M>{String.raw`n = (1.96\,\sigma_0 + 0.8416\,\sigma_1)^2/\delta^2`}</M> per class.</>}
          parts={[
            {
              title: <>Where does the test reject?</>,
              steps: [
                { do: <>Suppose there’s no gap. Then both classes have the common rate 0.1571, and the difference of the two rates has the standard error</>, math: r`\sqrt{0.1571 \cdot 0.8429 \cdot \left(\frac{1}{250} + \frac{1}{250}\right)} = 0.03255` },
                { do: <>The test rejects beyond 1.96 of them.</>, math: r`1.96 \cdot 0.03255 = 0.0638` },
              ],
              so: <>It needs to see a gap of at least 6.38 points.</>,
            },
            {
              title: <>How often does that happen?</>,
              steps: [
                { do: <>The real gap is <M>{r`0.1813 - 0.1329 = 0.0484`}</M>. The observed gap varies around it, with</>, math: r`\sqrt{\frac{0.1813 \cdot 0.8187 + 0.1329 \cdot 0.8671}{250}} = 0.03248` },
                { do: <>How far is the cut-off from the real gap, in these units?</>, math: r`\frac{0.0484 - 0.0638}{0.03248} = -0.474` },
                { do: <>Look up the chance of getting beyond the cut-off.</>, math: r`\Phi(-0.474) = 0.318` },
              ],
              so: <>0.318. In two of three cases the test would miss the gap.</>,
            },
            {
              title: <>Cases for 80%</>,
              steps: [
                { do: <>Use the sample size formula. It needs the spread per case without a gap, and with it.</>, math: r`\sigma_0 = \sqrt{2 \cdot 0.1571 \cdot 0.8429} = 0.5146, \qquad \sigma_1 = \sqrt{0.1813 \cdot 0.8187 + 0.1329 \cdot 0.8671} = 0.5135` },
                { do: <>Put them in. 1.96 belongs to the 5%, and 0.8416 to the 80%.</>, math: r`n = \frac{(1.96 \cdot 0.5146 + 0.8416 \cdot 0.5135)^2}{0.0484^2} = 886.2` },
                { do: <>Round up. That’s for one class, and there are two.</>, math: r`887 \cdot 2 = 1774` },
              ],
              so: <>887 for each class, so about 1,774 cases</>,
            },
          ]}
          answer={<>Power 0.318 on 500 cases; 887 per class, about 1,774 cases, for 80%.</>}
          check={<>The cell, with the unrounded rates and the world&rsquo;s exact class shares, gives 0.318 and 1,771, and
            its drawn test sets reject 32.2% of the time at 500.</>}
          trap={<>Reading the p = 0.32 on your test set as evidence that the gap is small. A test with power 0.32 misses a
            real gap two times in three; its silence says almost nothing.</>}
        />

        <Worked
          n={2}
          verify="10785, 21570, 0.479"
          title="How many cases for the challenger's lead?"
          technique="when the two spreads agree, the one-σ formula is enough: n = 7.849 σ²/δ² per arm"
          given={<>The model is right on 84,293 of the world&rsquo;s 100,000 cases and the challenger on 85,656. An A/B test
            scores each on its own fresh cases, two-sided at 0.05. How many cases per arm give 80% power? What power does
            the z-tests page&rsquo;s 5,000 per arm have?</>}
          read={<>Two independent proportions. The gap&rsquo;s variance is the sum of the two rates&rsquo; variances, and
            the pooled spread under no gap differs from it by 0.03%, so one <M>{String.raw`\sigma`}</M> serves.</>}
          plan={<><M>{String.raw`n = 7.849\,(p_Aq_A + p_Bq_B)/\delta^2`}</M>, then the power formula at{" "}
            <M>{String.raw`n = 5{,}000`}</M>.</>}
          parts={[
            {
              title: <>Cases for 80%</>,
              steps: [
                { do: <>The gap is <M>{r`0.85656 - 0.84293 = 0.01363`}</M>.</> },
                { do: <>Its variance is the sum of both variances, divided by the cases in each arm. Work out the sum.</>, math: r`0.84293 \cdot 0.15707 + 0.85656 \cdot 0.14344 = 0.13240 + 0.12286 = 0.25526` },
                { do: <>The number 7.849 is <M>{r`(1.96 + 0.8416)^2`}</M>, for 5% and 80%.</>, math: r`n = \frac{7.849 \cdot 0.25526}{0.01363^2} \approx 10\,785` },
                { do: <>There are two arms.</>, math: r`2 \cdot 10\,785 = 21\,570` },
              ],
              so: <>10,785 for each arm, 21,570 in all</>,
            },
            {
              title: <>The power with 5,000 in each arm</>,
              steps: [
                { do: <>Find the standard error of the gap.</>, math: r`\sqrt{\frac{0.25526}{5000}} = 0.007145` },
                { do: <>How many standard errors is the real gap?</>, math: r`\frac{0.01363}{0.007145} = 1.908` },
                { do: <>The test rejects beyond 1.96. So the chance is</>, math: r`\Phi(1.908 - 1.96) = \Phi(-0.052) = 0.479` },
              ],
              so: <>0.479, about a coin flip</>,
            },
          ]}
          answer={<>10,785 cases per arm, 21,570 in all; at 5,000 per arm the power is 0.479.</>}
          check={<>The z-tests page ran 10,000 experiments at 5,000 per arm and rejected 47.7% of the time. The cell&rsquo;s
            two-spread formula gives 21,575 in all.</>}
          trap={<>Scaling by the gap instead of its square. The classes&rsquo; gap is 3.55 times the challenger&rsquo;s, so
            the challenger needs <M>{String.raw`3.55^2 \approx 12.6`}</M> times the cases, not 3.55 times.</>}
        />

        <Worked
          n={3}
          verify="0.198, 3207, 292"
          title="How many cases does a slicing need?"
          technique="the noncentrality λ grows in proportion to n, so the cases for 80% power are n × λ₈₀/λ"
          given={<>On 500 cases, the test of whether the model&rsquo;s errors depend on feature 0 has noncentrality{" "}
            <M>{String.raw`\lambda = 1.224`}</M> with the feature cut in halves and <M>{String.raw`20.50`}</M> with it cut in
            fifths (problem 13 on the chi-squared page). The noncentral chi-squared reaches 80% power at 0.05 when{" "}
            <M>{String.raw`\lambda = 7.849`}</M> on 1 degree of freedom and <M>{String.raw`11.94`}</M> on 4. Find the power of
            halves on 500 cases, and the cases each slicing needs for 80%.</>}
          read={<>On 1 degree of freedom the statistic is <M>{String.raw`(Z + \sqrt\lambda)^2`}</M>, a z-test with shift{" "}
            <M>{String.raw`\sqrt\lambda`}</M>. And <M>{String.raw`\lambda`}</M> is <M>n</M> times a fixed amount per case.</>}
          plan={<>The z-test power at shift <M>{String.raw`\sqrt{1.224}`}</M>; then scale <M>n</M> by{" "}
            <M>{String.raw`\lambda_{80}/\lambda`}</M>.</>}
          parts={[
            {
              title: <>The power of halves</>,
              steps: [
                { do: <>With 1 degree of freedom, the test is a z-test, shifted by the root of <M>{r`\lambda`}</M>.</>, math: r`\sqrt{1.224} = 1.1063` },
                { do: <>It rejects beyond 1.96, on either side.</>, math: r`\Phi(1.1063 - 1.96) + \Phi(-1.1063 - 1.96) = 0.1966 + 0.0011 = 0.198` },
              ],
              so: <>0.198</>,
            },
            {
              title: <>Cases for 80%</>,
              steps: [
                { do: <><M>{r`\lambda`}</M> grows in step with the number of cases. So ask how many times larger it has to be.</> },
                { do: <><strong>Halves</strong> have 1.224 with 500 cases, and need 7.849.</>, math: r`500 \cdot \frac{7.849}{1.224} = 3206.3 \;\to\; 3207` },
                { do: <><strong>Fifths</strong> have 20.50 with 500 cases, and need 11.94.</>, math: r`500 \cdot \frac{11.94}{20.50} = 291.2 \;\to\; 292` },
              ],
              so: <>3,207 for halves, and 292 for fifths</>,
            },
          ]}
          answer={<>Halves have power 0.198 on 500 cases and need 3,207 for 80%; fifths need 292.</>}
          check={<>The cell, with the world&rsquo;s unrounded rates (<M>{String.raw`\lambda = 1.25`}</M> for halves), gives
            0.201 and 3,148 for halves, 291 for fifths.</>}
          trap={<>Thinking more slices always cost power because each adds a degree of freedom. They do cost some, but a
            slicing that keeps the pattern raises <M>{String.raw`\lambda`}</M> far more: feature 0&rsquo;s halves average its
            rise with its fall and keep a sixteenth of it.</>}
        />

        <Worked
          n={4}
          verify="0.0926, 0.056, 2.421, 4.01"
          title="What does a significant result on 1,000 cases report?"
          technique="condition on rejecting: the mean of a normal beyond a cut-off is μ + φ(c − μ)/(1 − Φ(c − μ))"
          given={<>An A/B test of the challenger against the model has 500 cases per arm, so the observed gap is roughly
            normal around the true 0.01363 with standard error 0.02259. Find the power, the share of significant results
            with the wrong sign, and, among the significant results with the right sign, the average observed gap in
            standard errors and as a multiple of the truth.</>}
          read={<>In standard-error units the observed gap is <M>{String.raw`Z \sim N(\mu, 1)`}</M> with{" "}
            <M>{String.raw`\mu = 0.01363/0.02259`}</M>. Significant means beyond <M>{String.raw`\pm 1.96`}</M>.</>}
          plan={<>The two tails give the power and the wrong-sign share; the truncated-normal mean gives the size.</>}
          parts={[
            {
              title: <>The power</>,
              steps: [
                { do: <>Measure the real gap in standard errors.</>, math: r`\mu = \frac{0.01363}{0.02259} = 0.6034` },
                { do: <>How often does the result land above 1.96? And below −1.96, on the wrong side?</>, math: r`\begin{aligned}P(Z > 1.96) &= 1 - \Phi(1.96 - 0.6034) = 0.08745\\ P(Z < -1.96) &= \Phi(-1.96 - 0.6034) = 0.00518\end{aligned}` },
                { do: <>Add them.</>, math: r`0.08745 + 0.00518 = 0.0926` },
              ],
              so: <>0.0926. Only one in eleven tests is significant.</>,
            },
            {
              title: <>The wrong sign</>,
              steps: [
                { do: <>What part of the significant results lies on the wrong side?</>, math: r`\frac{0.00518}{0.0926} = 0.056` },
              ],
              so: <>5.6%</>,
            },
            {
              title: <>The average reported gap</>,
              steps: [
                { do: <>Take only the results above 1.96. The average of a normal variable beyond a cut-off is its mean, plus the height of the curve there over the area beyond.</>, math: r`0.6034 + \frac{\varphi(1.357)}{0.08745} = 0.6034 + \frac{0.1590}{0.08745} = 2.421` },
                { do: <>Compare that with the truth.</>, math: r`\frac{2.421}{0.6034} = 4.01` },
              ],
              so: <>2.421 standard errors, about four times the real gap</>,
            },
          ]}
          answer={<>Power 0.0926; 5.6% of significant results have the wrong sign; the others report on average 2.421
            standard errors, 4.01 times the true gap.</>}
          check={<>The cell&rsquo;s 20,000 experiments on 1,000 cases: 9.1% significant, an average gap 4.00 times the
            truth, 5.3% the wrong way.</>}
          trap={<>Taking a significant result&rsquo;s gap as the best guess of the true one. Conditioned on significance it
            is biased away from zero, and the weaker the test the worse; the second test set is there to measure it
            again without the filter.</>}
        />

        <Practice
          problems={POWER_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Use <M>{String.raw`z_{0.025} = 1.96`}</M>, <M>{String.raw`z_{0.2} = 0.8416`}</M>,{" "}
            <M>{String.raw`z_{0.1} = 1.2816`}</M> and <M>{String.raw`z_{0.005} = 2.5758`}</M>; tests are two-sided at 0.05
            unless a problem says otherwise. The third band has progressive hints: take the first early and the second
            late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Budget times variance.</strong> Cauchy&ndash;Schwarz bounds the product of what a design costs and how
            noisy it is, whatever the split, so the split that attains the bound is the best one: put cases where the
            spread is large and the price is low.
          </li>
          <li>
            <strong>Count every covariance.</strong> Correlated cases inside a group multiply a count&rsquo;s variance by{" "}
            <M>{String.raw`1 + (m-1)\rho`}</M>, and the cases a test needs grow by the same factor, with a ceiling on what
            any number of cases per source can buy.
          </li>
          <li>
            <strong>A relabelled p-value adds nothing.</strong> Observed power is computed from the p-value alone, so it
            carries no evidence the p-value did not.
          </li>
          <li>
            <strong>An interval and a test are one object.</strong> An interval of half-width <M>h</M> excludes 0 exactly
            when the test rejects, so planning for a margin of <M>h</M> gives an even chance of detecting a gap of{" "}
            <M>h</M>.
          </li>
        </ul>

        <Proof title="why power is the tail of a slid curve, where the sample-size formula comes from, why a chi-squared test's power is a noncentral chi-squared, and what rejecting does to the reported gap">
          <p>
            <strong>Power.</strong> Let the estimate <M>{String.raw`\hat\delta`}</M> be approximately normal, with standard
            error <M>{String.raw`\text{SE}_0`}</M> if there is no gap and mean <M>{String.raw`\delta`}</M> and standard error{" "}
            <M>{String.raw`\text{SE}_1`}</M> if there is. The test rejects when{" "}
            <M>{String.raw`|\hat\delta| \ge z\,\text{SE}_0`}</M>, with <M>{String.raw`z = z_{\alpha/2}`}</M>, so
          </p>
          <MathBlock>{String.raw`\begin{gathered} P(\text{reject}) = P(\hat\delta \ge z\,\text{SE}_0) + P(\hat\delta \le -z\,\text{SE}_0) \\ = \Phi\Big(\frac{\delta - z\,\text{SE}_0}{\text{SE}_1}\Big) + \Phi\Big(\frac{-\delta - z\,\text{SE}_0}{\text{SE}_1}\Big), \end{gathered}`}</MathBlock>
          <p>
            which is the statement&rsquo;s formula when <M>{String.raw`\text{SE}_0 = \text{SE}_1`}</M>. At{" "}
            <M>{String.raw`\delta = 0`}</M> it is <M>{String.raw`2\Phi(-z) = \alpha`}</M>.
          </p>
          <p>
            <strong>Sample size.</strong> Write <M>{String.raw`\text{SE}_i = \sigma_i/\sqrt n`}</M> and drop the far tail.
            Power <M>{String.raw`1 - \beta`}</M> means the first term equals <M>{String.raw`\Phi(z_\beta)`}</M>, so
          </p>
          <MathBlock>{String.raw`\frac{\delta\sqrt n - z_{\alpha/2}\,\sigma_0}{\sigma_1} = z_\beta \quad\Longrightarrow\quad n = \frac{(z_{\alpha/2}\,\sigma_0 + z_\beta\,\sigma_1)^2}{\delta^2}.`}</MathBlock>
          <p>
            <strong>The noncentral chi-squared.</strong> The chi-squared page&rsquo;s proof wrote{" "}
            <M>{String.raw`X^2 \approx \lVert Z\rVert^2`}</M> with <M>Z</M> confined to a space of df dimensions. When the
            claim is false, <M>Z</M> has a mean vector <M>{String.raw`\mu`}</M> in that space as well, so in rotated
            coordinates <M>{String.raw`X^2 \approx \sum_j (Z_j + \mu_j)^2`}</M> with independent standard normals{" "}
            <M>{String.raw`Z_j`}</M>. Its mean is <M>{String.raw`\text{df} + \lambda`}</M> with{" "}
            <M>{String.raw`\lambda = \lVert\mu\rVert^2`}</M>, and its distribution depends on <M>{String.raw`\mu`}</M> only
            through <M>{String.raw`\lambda`}</M>, since a rotation can carry <M>{String.raw`\mu`}</M> onto one axis. Every{" "}
            <M>{String.raw`\mu_j`}</M> grows like <M>{String.raw`\sqrt n`}</M>, so <M>{String.raw`\lambda`}</M> grows like{" "}
            <M>n</M>. On one degree of freedom,
          </p>
          <MathBlock>{String.raw`P\big((Z + \sqrt\lambda)^2 > z^2\big) = \Phi(\sqrt\lambda - z) + \Phi(-\sqrt\lambda - z),`}</MathBlock>
          <p>
            the z-test&rsquo;s power with shift <M>{String.raw`\sqrt\lambda`}</M>; 80% at 0.05 needs{" "}
            <M>{String.raw`\sqrt\lambda = 1.96 + 0.8416`}</M>, so <M>{String.raw`\lambda = 7.849`}</M>.
          </p>
          <p>
            <strong>What rejecting does to the reported gap.</strong> In standard-error units the estimate is{" "}
            <M>{String.raw`Z \sim N(\mu, 1)`}</M>. Since <M>{String.raw`(z - \mu)\varphi(z - \mu)`}</M> is the derivative of{" "}
            <M>{String.raw`-\varphi(z - \mu)`}</M>,
          </p>
          <MathBlock>{String.raw`\begin{gathered} \int_c^\infty z\,\varphi(z - \mu)\,dz = \mu\,\big(1 - \Phi(c - \mu)\big) + \varphi(c - \mu), \\ E[Z \mid Z > c] = \mu + \frac{\varphi(c - \mu)}{1 - \Phi(c - \mu)}. \end{gathered}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            As the true gap shrinks, <M>{String.raw`\mu \to 0`}</M> and the significant results still report{" "}
            <M>{String.raw`\varphi(1.96)/(1 - \Phi(1.96)) = 2.34`}</M> standard errors on average, so their ratio to the
            truth grows without bound; and the two tails become equal, so half the significant results have the wrong sign.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            The challenger&rsquo;s lead needs 21,575 cases when each model is scored on cases of its own. Score both on the
            same cases and the arithmetic changes: only the cases where exactly one model is right say anything about which
            is better, and the test built on them, McNemar&rsquo;s, needs about 4,250 cases for the same power. That is the
            next page, and the start of the last chapter: inference for comparing models.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The logic of a test", href: "/learn/statistical-inference/the-logic-of-a-test" },
            { label: "z-tests", href: "/learn/statistical-inference/z-tests" },
            { label: "Chi-squared tests", href: "/learn/statistical-inference/chi-squared-tests" },
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Statistical significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/chi-squared-tests", label: "Chi-squared tests" }}
          next={{ href: "/learn/statistical-inference/two-models-one-test-set", label: "Two models, one test set" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from scipy.stats import norm

def power(gap, se0, se1, alpha=0.05):           # a two-sided z-test at level alpha
    z = norm.ppf(1 - alpha / 2)                 # the cut-off comes from the no-gap curve, whose spread is se0
    return norm.cdf((gap - z * se0) / se1) + norm.cdf((-gap - z * se0) / se1)

wrong = ~right
w0 = np.mean(y_world == 0)                      # class 0's share of the world
r0, r1, rbar = wrong[y_world == 0].mean(), wrong[y_world == 1].mean(), wrong.mean()
pA, pB = right.mean(), right_c.mean()
pbar = (pA + pB) / 2

def classes(n):                                 # error rates of class 0 and class 1 within one test set of n cases
    n0, n1 = n * w0, n * (1 - w0)
    return r0 - r1, np.sqrt(rbar * (1 - rbar) * (1 / n0 + 1 / n1)), np.sqrt(r0 * (1 - r0) / n0 + r1 * (1 - r1) / n1)

def claim(n):                                   # the claim "86% accurate" against the model's true accuracy
    return pA - 0.86, np.sqrt(0.86 * 0.14 / n), np.sqrt(pA * (1 - pA) / n)

def ab(n):                                      # the challenger against the model, n / 2 separate cases each
    m = n / 2
    return pB - pA, np.sqrt(pbar * (1 - pbar) * 2 / m), np.sqrt((pA * (1 - pA) + pB * (1 - pB)) / m)

def cases_for(target, gaps):                    # the smallest n whose power reaches the target, by bisection
    lo, hi = 10.0, 1e7
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if power(*gaps(mid)) < target else (lo, mid)
    return np.ceil(hi)

rng = np.random.default_rng(15)
def drawn(name, n, reps=4000):                  # the share of fresh test sets from the world that reject
    if name == "classes":
        n0 = rng.binomial(n, w0, reps)
        e0, e1 = rng.binomial(n0, r0) / n0, rng.binomial(n - n0, r1) / (n - n0)
        e = (e0 * n0 + e1 * (n - n0)) / n
        z = (e0 - e1) / np.sqrt(e * (1 - e) * (1 / n0 + 1 / (n - n0)))
    elif name == "claim":
        z = (rng.binomial(n, pA, reps) / n - 0.86) / np.sqrt(0.86 * 0.14 / n)
    else:
        a, b = rng.binomial(n // 2, pA, reps), rng.binomial(n // 2, pB, reps)
        q = (a + b) / n
        z = (b - a) / (n / 2) / np.sqrt(q * (1 - q) * 4 / n)
    return np.mean(np.abs(z) >= 1.96)

sizes = (500, 2000, 10000)
print("two-sided z-tests at 0.05; n counts the cases in all")
print(f"  {'':27} {'true gap':<11}{'power at n = 500':>23}{'2,000':>9}{'10,000':>9}   {'n for 80%':>10}{'90%':>7}")
for label, name, gaps in (("class 0 vs class 1 errors", "classes", classes),
                          ('the claim "86% accurate"', "claim", claim),
                          ("challenger vs model", "ab", ab)):
    p = [power(*gaps(n)) for n in sizes]
    d = [drawn(name, n) for n in sizes]
    print(f"  {label:<27} {abs(gaps(1)[0]) * 100:4.2f} points   formula {p[0]:12.3f} {p[1]:8.3f} {p[2]:8.3f}"
          f"   {cases_for(0.8, gaps):10,.0f} {cases_for(0.9, gaps):6,.0f}")
    print(f"  {'':<27} {'':<11}   drawn   {d[0]:12.3f} {d[1]:8.3f} {d[2]:8.3f}")`;

const codeOneLib = `from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

wrong = ~right
w0 = np.mean(y_world == 0)
r0, r1 = wrong[y_world == 0].mean(), wrong[y_world == 1].mean()
pA, pB = right.mean(), right_c.mean()
calc = NormalIndPower()                         # works on Cohen's h, a difference of arcsine-square-root rates

# (label, effect size h, second group's size over the first's or 0 for one group, cases in all per first-group case)
tests = (("class 0 vs class 1 errors", proportion_effectsize(r0, r1), (1 - w0) / w0, 1 / w0),
         ('the claim "86% accurate"', proportion_effectsize(pA, 0.86), 0, 1),
         ("challenger vs model", proportion_effectsize(pB, pA), 1, 2))
print("statsmodels NormalIndPower, two-sided at 0.05; n counts the cases in all")
print(f"  {'':27} {'h':>7} {'power at n = 500':>16}{'2,000':>9}{'10,000':>9}   {'n for 80%':>10}{'90%':>7}")
for label, h, ratio, per in tests:
    p = [calc.power(h, nobs1=n / per, alpha=0.05, ratio=ratio) for n in (500, 2000, 10000)]
    n80, n90 = (np.ceil(per * calc.solve_power(h, power=q, alpha=0.05, ratio=ratio)) for q in (0.8, 0.9))
    print(f"  {label:<27} {abs(h):7.4f} {p[0]:16.3f} {p[1]:8.3f} {p[2]:8.3f}   {n80:10,.0f} {n90:6,.0f}")`;

const outOne = `two-sided z-tests at 0.05; n counts the cases in all
                              true gap          power at n = 500    2,000   10,000    n for 80%    90%
  class 0 vs class 1 errors   4.84 points   formula        0.318    0.846    1.000        1,771  2,369
                                            drawn          0.322    0.847    1.000
  the claim "86% accurate"    1.71 points   formula        0.208    0.591    0.998        3,339  4,511
                                            drawn          0.195    0.587    0.999
  challenger vs model         1.36 points   formula        0.071    0.137    0.479       21,575 28,882
                                            drawn          0.073    0.131    0.487`;

const outOneLib = `statsmodels NormalIndPower, two-sided at 0.05; n counts the cases in all
                                    h power at n = 500    2,000   10,000    n for 80%    90%
  class 0 vs class 1 errors    0.1334            0.320    0.847    1.000        1,763  2,361
  the claim "86% accurate"     0.0480            0.189    0.574    0.998        3,405  4,558
  challenger vs model          0.0382            0.071    0.137    0.479       21,567 28,873`;

const codeTwo = `from scipy.stats import nct, ncx2, chi2, t as tdist
from sklearn.linear_model import LogisticRegression

def bisect(pw, target=0.8):                     # the smallest n whose power reaches the target
    lo, hi = 2.0, 1e7
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if pw(mid) < target else (lo, mid)
    return np.ceil(hi)

# the t-tests page: an early model (first 200 training rows) against the model, case by case on log-loss
rows = np.arange(N)
early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[:200], y_train[:200])
d = np.log(model.predict_proba(X_world)[rows, y_world]) - np.log(early.predict_proba(X_world)[rows, y_world])
effect = d.mean() / d.std()                     # the gap in units of the differences' spread

def paired_power(n):                            # t = mean / (s / sqrt n) is noncentral t with this centre
    c = tdist.ppf(0.975, n - 1)
    return nct.sf(c, n - 1, effect * np.sqrt(n)) + nct.cdf(-c, n - 1, effect * np.sqrt(n))

print(f"paired t: loss gap {d.mean():.5f}, sd of the differences {d.std():.5f}, effect {effect:.4f}")
print("  power at n = " + "   ".join(f"{n}: {paired_power(n):.3f}" for n in (50, 100, 200, 500))
      + f"   n for 80%: {bisect(paired_power):.0f}")

# the chi-squared tests page: errors by equal slices of a feature, k x 2 tables on k - 1 df
wrong = ~right
rbar = wrong.mean()
print("slicing tests: lambda grows with n; power from the noncentral chi-squared")
print("  feature  slices   lambda at 500   power at 500    n for 80%")
for f in (0, 3, 2):
    twentieth = np.searchsorted(np.quantile(X_world[:, f], np.arange(1, 20) / 20), X_world[:, f])
    rate = np.array([wrong[twentieth == j].mean() for j in range(20)])
    for k in (2, 5, 10, 20):
        r = rate.reshape(k, 20 // k).mean(axis=1)                 # equal slices: the mean of their twentieths
        w2 = np.mean((r - rbar) ** 2) / (rbar * (1 - rbar))       # lambda per case
        pw = lambda n: ncx2.sf(chi2.ppf(0.95, k - 1), k - 1, n * w2)
        print(f"  {f:>7} {k:>7} {500 * w2:15.2f} {pw(500):14.3f} {bisect(pw):12,.0f}")`;

const codeTwoLib = `from statsmodels.stats.power import TTestPower, GofChisquarePower
from sklearn.linear_model import LogisticRegression

rows = np.arange(N)
early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[:200], y_train[:200])
d = np.log(model.predict_proba(X_world)[rows, y_world]) - np.log(early.predict_proba(X_world)[rows, y_world])
effect = d.mean() / d.std()
tp = TTestPower()                               # one-sample or paired t, two-sided by default
print(f"paired t: loss gap {d.mean():.5f}, sd of the differences {d.std():.5f}, effect {effect:.4f}")
print("  power at n = " + "   ".join(f"{n}: {tp.power(effect, n, 0.05):.3f}" for n in (50, 100, 200, 500))
      + f"   n for 80%: {np.ceil(tp.solve_power(effect, power=0.8, alpha=0.05)):.0f}")

wrong = ~right
rbar = wrong.mean()
gp = GofChisquarePower()                        # lambda = n w^2 on n_bins - 1 df: k slices give k - 1
print("slicing tests: lambda grows with n; power from the noncentral chi-squared")
print("  feature  slices   lambda at 500   power at 500    n for 80%")
for f in (0, 3, 2):
    twentieth = np.searchsorted(np.quantile(X_world[:, f], np.arange(1, 20) / 20), X_world[:, f])
    rate = np.array([wrong[twentieth == j].mean() for j in range(20)])
    for k in (2, 5, 10, 20):
        r = rate.reshape(k, 20 // k).mean(axis=1)
        w = np.sqrt(np.mean((r - rbar) ** 2) / (rbar * (1 - rbar)))   # Cohen's w: lambda = n w^2
        print(f"  {f:>7} {k:>7} {500 * w * w:15.2f} {gp.power(w, 500, 0.05, n_bins=k):14.3f}"
              f" {np.ceil(gp.solve_power(w, power=0.8, alpha=0.05, n_bins=k)):12,.0f}")`;

const outTwo = `paired t: loss gap 0.02654, sd of the differences 0.16937, effect 0.1567
  power at n = 50: 0.192   100: 0.342   200: 0.597   500: 0.938   n for 80%: 322
slicing tests: lambda grows with n; power from the noncentral chi-squared
  feature  slices   lambda at 500   power at 500    n for 80%
        0       2            1.25          0.201        3,148
        0       5           20.54          0.968          291
        0      10           22.98          0.944          341
        0      20           23.57          0.866          437
        3       2            1.12          0.185        3,501
        3       5            2.32          0.194        2,572
        3      10            2.87          0.167        2,723
        3      20            3.21          0.134        3,203
        2       2            1.28          0.205        3,060
        2       5            2.91          0.237        2,053
        2      10            5.36          0.301        1,461
        2      20            8.34          0.338        1,234`;

const codeThree = `from scipy.stats import norm

pA, pB = right.mean(), right_c.mean()
gap = pB - pA
rng = np.random.default_rng(19)
print(f"A/B experiments, separate cases, the true gap {gap * 100:.2f} points; 20,000 experiments at each size")
print(f"  {'cases in all':>12} {'significant':>13} {'gap when significant':>22} {'× the truth':>13} {'wrong sign':>12}"
      f" {'theory ×':>10} {'wrong sign':>12}")
for n in (200, 1000, 2000, 10000, 50000):
    m = n // 2
    a, b = rng.binomial(m, pA, 20000), rng.binomial(m, pB, 20000)
    q = (a + b) / n
    seen = (b - a) / m                                    # the gap each experiment reports
    sig = np.abs(seen) >= 1.96 * np.sqrt(q * (1 - q) * 2 / m)
    se = np.sqrt((pA * (1 - pA) + pB * (1 - pB)) / m)     # the reported gap is normal around the truth with this sd
    mu, c = gap / se, 1.96
    up, dn = norm.sf(c - mu), norm.cdf(-c - mu)           # significant the right way, and the wrong way
    size = (mu * (up - dn) + norm.pdf(c - mu) + norm.pdf(c + mu)) / (up + dn)   # mean |z| when significant
    print(f"  {n:>12,} {sig.mean():13.3f} {np.abs(seen[sig]).mean() * 100:15.2f} points {np.abs(seen[sig]).mean() / gap:13.2f}"
          f" {np.mean(seen[sig] < 0):12.3f} {size / mu:10.2f} {dn / (up + dn):12.3f}")

print('"observed power": the power a test would have if the truth equalled what it observed')
row = []
for p in (0.01, 0.05, 0.10, 0.32, 0.50):
    z = norm.isf(p / 2)
    row.append(f"p = {p:.2f}: {norm.cdf(z - 1.96) + norm.cdf(-z - 1.96):.3f}")
print("  " + "   ".join(row))`;

const outThree = `A/B experiments, separate cases, the true gap 1.36 points; 20,000 experiments at each size
  cases in all   significant   gap when significant   × the truth   wrong sign   theory ×   wrong sign
           200         0.061           11.77 points          8.64        0.216       8.74        0.221
         1,000         0.091            5.46 points          4.00        0.053       4.00        0.056
         2,000         0.134            3.93 points          2.89        0.013       2.88        0.018
        10,000         0.482            1.96 points          1.44        0.000       1.44        0.000
        50,000         0.989            1.37 points          1.01        0.000       1.01        0.000
"observed power": the power a test would have if the truth equalled what it observed
  p = 0.01: 0.731   p = 0.05: 0.500   p = 0.10: 0.376   p = 0.32: 0.169   p = 0.50: 0.104`;
