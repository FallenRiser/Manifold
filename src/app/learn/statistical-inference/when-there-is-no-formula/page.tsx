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
import ResampleLab from "@/components/labs/ResampleLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { RESAMPLE_PROBLEMS } from "@/content/inference/resample";

const r = String.raw;
export const metadata = {
  title: "When there is no formula — Manifold",
  description:
    "Intervals and tests for scores with no simple standard error, F1 and the AUC, by resampling: the bootstrap percentile interval and the paired permutation test. On a world with known truth: at 500 cases the bootstrap intervals cover 95% for accuracy, F1 and AUC; at 30 cases the AUC interval covers 89%, missing almost only by lying above the truth, and BCa repairs it. The swap test for accuracy is McNemar's test, and on your test set the challenger's F1 lead is clear (p = 0.006) while its AUC lead is noise (p = 0.71). Four worked examples, then thirteen problems with complete solutions.",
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

export default function ResamplePage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>When there is no formula</>}
        intro={<>Every interval so far came from a formula for a standard error. Accuracy is an average of right and
          wrong, so it has one. F1 is a ratio of two counts, and the area under the ROC curve compares every positive
          case with every negative one; neither is an average of independent cases, and neither has a simple formula.
          The fix is to let the computer do what the formulas did: resample the test set to see how much the score
          moves, and shuffle the two models&rsquo; outputs to see what &ldquo;no difference&rdquo; looks like.</>}
      />

      <div className="lesson">
        <h2>Two scores without a standard error</h2>
        <p>
          <strong>F1</strong> scores the model on class 1 alone. With TP true positives, FP false positives and FN false
          negatives it is <M>{String.raw`2\text{TP}/(2\text{TP} + \text{FP} + \text{FN})`}</M>, the harmonic mean of
          precision and recall. The true negatives never enter, and both the top and the bottom of the ratio change from
          one test set to the next. <strong>The AUC</strong>, the area under the ROC curve, uses the model&rsquo;s
          probabilities instead of its decisions: it is the share of (positive, negative) pairs of cases in which the
          positive gets the higher probability. A test set of 500 cases holds about 62,000 such pairs, and each case
          appears in hundreds of them, so the pairs are far from independent.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>The bootstrap percentile interval.</strong> From a test set of <M>n</M> cases with score{" "}
            <M>{String.raw`\hat\theta`}</M>, draw <M>n</M> cases with replacement, <M>B</M> times, and compute the score on
            each resample. The middle 95% of those <M>B</M> scores is the interval:
          </p>
          <MathBlock>{String.raw`\big[\, q_{0.025}(\hat\theta^*_1, \dots, \hat\theta^*_B),\ \ q_{0.975}(\hat\theta^*_1, \dots, \hat\theta^*_B) \,\big].`}</MathBlock>
          <p>
            <strong>The paired permutation test.</strong> To compare two models on the same cases, compute the lead{" "}
            <M>T</M> of one over the other. Under the null hypothesis that the two models&rsquo; outputs are
            interchangeable, swap each case&rsquo;s pair of outputs on a fair coin, <M>B</M> times, and recompute the lead{" "}
            <M>{String.raw`T^*_b`}</M>. With <M>k</M> of them at least as far from 0 as <M>T</M>,
          </p>
          <MathBlock>{String.raw`p = \frac{1 + k}{1 + B}.`}</MathBlock>
        </div>

        <p>
          The bootstrap rests on one idea, the plug-in principle. The spread of a score over fresh test sets depends on
          the world, which you cannot see; the test set is the best picture of the world you have, so draw fresh
          &ldquo;test sets&rdquo; from it instead. The permutation test needs no picture of the world at all: if the
          models are interchangeable, every swap pattern was as likely as the one you observed.
        </p>

        <h2>Your test set</h2>
        <p>
          The first cell computes all three scores from scratch on your 500 test cases and on the whole world. The AUC is
          computed from ranks: the positives&rsquo; ranks add up to the number of pairs they win plus the smallest sum
          they could have.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          All three fall short of the world&rsquo;s values: your test set is a little unkind to the model, as the
          earlier pages found for its accuracy. The question for each score is how far off a 500-case test set can be.
          The next cell asks the bootstrap.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · from scratch">{outTwo}</CodeOutput>
        <CodeOutput label="output · with scipy">{outTwoLib}</CodeOutput>

        <p>
          For accuracy, where a formula exists, the bootstrap agrees with it: a standard deviation of 0.0171 against
          the binomial 0.0170. That is no accident; problem 1 shows the two are the same thing in the limit. For F1 and
          the AUC the bootstrap gives what no simple formula did, intervals of 0.794 to 0.864 and 0.853 to 0.916, and
          both contain the world&rsquo;s values, 0.847 and 0.901. The scipy tab uses a refinement called BCa (bias
          corrected and accelerated), which shifts the percentiles it reads to allow for skew; at 500 cases it moves
          the ends by a few thousandths.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Now draw many fresh test sets of only 30 cases from the world, and give each its bootstrap interval
            for the AUC. How often does the interval contain the world&rsquo;s AUC, 0.901?</>}
          options={["About 95%", "About 99%: small test sets get wide intervals", "About 89%", "About 75%"]}
          nudge="Locked in. The lab answers it."
        />

        <h2>Why resampling works, and where it slips</h2>
        <p>
          A resample of your 500 cases contains on average only 316 different ones, many of them twice or more (problem
          11). That duplication makes the resampled scores vary roughly as much as scores on fresh test sets do, so
          their spread estimates the real spread. But the resampled scores spread around <em>your</em> score, not
          around the world&rsquo;s. The bootstrap gets the width of the sampling distribution approximately right and
          leaves its centre wherever your test set happened to land. The percentile interval works when the spread is
          about the same wherever the test set lands.
        </p>
        <p>
          For the AUC, it is not. The world&rsquo;s AUC is 0.90, close to the ceiling of 1, and an AUC near 1 has little
          room to vary. A 30-case test set that happens to rank its cases almost perfectly, say an AUC of 0.985, looks
          precise as well: its resamples spread less than half as much as test sets really do (problem 12). Its interval
          sits above 0.90 and misses. An unlucky test set at 0.78 gets a wide interval that still reaches the truth. So
          the misses pile up on one side.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>The lab opens on your own 500 cases: the bars are the AUCs of 1,000 resamples, the outline is how
            the AUC really varies over fresh 500-case test sets, and the two have nearly the same shape, centred in
            different places. Draw 100 test sets and watch where the misses fall. Then switch to 30 cases, draw a few
            hundred, and find a test set whose AUC is near 1: its bars bunch up against the top while the outline stays
            wide. Compare the AUC&rsquo;s misses with the accuracy&rsquo;s.</>}
          insight={<>Over 2,000 test sets of 500 cases the percentile interval covers 95.2% for accuracy, 94.6% for F1
            and 94.6% for the AUC, its misses already leaning high (3.7% above the truth, 1.7% below). At 30 cases the AUC interval covers 89.2%: it
            lies above the truth 10.2% of the time and below it 0.65%. The luckiest tenth of those test sets average an
            AUC of 0.985 with intervals 0.056 wide; the unluckiest tenth average 0.783 with intervals 0.36 wide. At 100
            cases the AUC covers 93.5%. BCa, the scipy default, covers 95.1% at 30 cases and 95.3% at 100 for the AUC,
            but only 90.6% for accuracy at 30, where the score can take just 31 values.</>}
        >
          <ResampleLab />
        </LabFrame>

        <p>
          The lab also shows what does not go wrong. At 500 cases all three scores get honest intervals, and the
          bootstrap histogram of a single test set tracks the real spread closely. The failure at 30 cases is not the
          bootstrap misjudging the noise in general; it is that the noise depends on where the score lands, and a test
          set can only report the noise at its own value. BCa estimates how fast the spread changes with the score and
          tilts the interval to match, which is why it repairs the AUC. On accuracy at 30 cases it does worse than the
          plain percentiles, because 31 possible values are too coarse for its corrections. No interval method is best
          everywhere; the lab is how you find out.
        </p>

        <h2>A test by shuffling</h2>
        <p>
          The{" "}
          <Link href="/learn/statistical-inference/two-models-one-test-set" style={link}>page on two models</Link> built
          a world with no gap by swapping the model&rsquo;s and the challenger&rsquo;s verdicts case by case on a coin
          flip. A permutation test does exactly that to your test set. If the two models were interchangeable, every
          pattern of swaps would be as likely as the one observed, so the leads they produce show how big a lead chance
          alone makes. The cell runs 10,000 swap patterns for all three scores. Each case keeps its label; only which
          model produced which probability is randomised.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeThree} withLibrary={codeThreeLib} />
        <CodeOutput label="output · from scratch">{outThree}</CodeOutput>
        <CodeOutput label="output · with scipy">{outThreeLib}</CodeOutput>

        <p>
          For accuracy, swapping two verdicts changes nothing unless the models disagree on that case, so only the 59
          disagreements matter, and each swap moves the lead by one case either way. The swap distribution is then a
          binomial on 59 fair coins, which is exactly McNemar&rsquo;s test: 0.0164 from 10,000 random swaps against the
          exact 0.0183 (worked example 3 shows why on eight cases). The permutation test reproduces the formula where
          there is one, as the bootstrap did.
        </p>
        <p>
          F1 tells a sharper story: a lead of 4.07 points with p = 0.006. The challenger&rsquo;s advantage on your test
          set sits in class 1 (the page on two models found 8 class-1 cases where only the model was right against 26
          where only the challenger was), and F1 looks at nothing else. The AUC goes the other way. The challenger leads
          by half a point, and seven swap patterns in ten produce a lead at least that large: p = 0.71. On the
          whole world the model&rsquo;s AUC is 0.901 and the challenger&rsquo;s 0.891, so the model ranks cases better
          even though the challenger decides better at the 0.5 threshold. The tree gives only 23 distinct
          probabilities, and many cases it scores the same cannot be ordered at all. Which model is better depends on
          which score you ask, and each score needs its own test.
        </p>
        <p>
          The swap test&rsquo;s null hypothesis is stronger than &ldquo;the two scores are equal&rdquo;: it says the two
          models&rsquo; outputs are interchangeable on every case. For a difference in accuracy the two come to the same
          thing; for AUC, two models can have equal AUCs and still produce probabilities of different shapes, and the
          swap test may then reject. When that matters, a bootstrap interval for the difference, resampling cases and
          keeping each case&rsquo;s pair together, answers the narrower question.
        </p>

        <Callout color={MINT} title="Fisher, Pitman, Efron">
          <p style={{ marginBottom: 0 }}>
            Ronald Fisher used the permutation argument in 1935 to justify randomised experiments, and Edwin Pitman worked
            out permutation tests for means and correlations in 1937; they were exact, but only computable for small
            samples until computers made random permutations cheap. Bradley Efron introduced the bootstrap in 1979 as a
            more general relative of Maurice Quenouille&rsquo;s and John Tukey&rsquo;s jackknife, and in 1987 proposed
            the BCa interval that scipy uses by default. For the AUC, James Hanley and Barbara McNeil gave the standard
            error in problem 8 in 1982, and Elizabeth DeLong, David DeLong and Daniel Clarke-Pearson a nonparametric
            test for two AUCs on the same cases in 1988.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.2963, 0.2722, 0.3333"
          title="Every resample of a three-case test set"
          technique="a resample is n independent draws from the sample: list them, or use the binomial"
          given={<>A test set has three cases: the model gets two right and one wrong. Find the chance that a resample
            has all three right, the standard deviation of the resampled accuracy over all resamples, and{" "}
            <M>{String.raw`s/\sqrt n`}</M> with <M>s</M> the sample standard deviation of the three 0/1 verdicts.</>}
          read={<>With three cases there are <M>{String.raw`3^3 = 27`}</M> equally likely ordered resamples, so the
            bootstrap distribution can be written out in full: no randomness, no <M>B</M>.</>}
          plan={<>The number right in a resample is binomial with 3 draws and probability 2/3. Its variance gives the
            bootstrap standard deviation; compare it with the textbook standard error.</>}
          parts={[
            {
              title: <>All three right</>,
              steps: [
                { do: <>A resample draws three times from the three cases, and puts each back. Two of the three are right.</>, math: r`\left(\frac23\right)^3 = \frac{8}{27} = 0.2963` },
              ],
              so: <><M>{r`\tfrac{8}{27}`}</M></>,
            },
            {
              title: <>The bootstrap standard deviation</>,
              steps: [
                { do: <>The number of right ones in a resample is binomial, with 3 tries and chance <M>{r`\tfrac23`}</M>. For the share, the variance is <M>{r`p(1 - p)`}</M> over 3.</>, math: r`\sqrt{\frac{\tfrac23 \cdot \tfrac13}{3}} = \sqrt{\frac{2}{27}} = 0.2722` },
              ],
              so: <>0.272</>,
            },
            {
              title: <>The textbook standard error</>,
              steps: [
                { do: <>Find <M>{r`s`}</M> for the values 1, 1 and 0, with the mean <M>{r`\tfrac23`}</M>. Divide by <M>{r`3 - 1 = 2`}</M>.</>, math: r`s^2 = \frac{(1 - \tfrac23)^2 + (1 - \tfrac23)^2 + (0 - \tfrac23)^2}{2} = \frac13` },
                { do: <>Divide <M>{r`s`}</M> by the root of 3.</>, math: r`\frac{s}{\sqrt3} = \sqrt{\frac19} = \frac13` },
              ],
              so: <>0.333. It’s larger, because it divides by 2 and not by 3.</>,
            },
          ]}
          answer={<>8/27 = 0.296 of resamples are perfect; the bootstrap standard deviation is 0.272, against 0.333 for{" "}
            <M>{String.raw`s/\sqrt n`}</M>.</>}
          check={<>The distribution of the number right is 1, 6, 12, 8 out of 27 for 0, 1, 2, 3 right; its mean is 2 and
            its variance <M>{String.raw`(4 \cdot 1 + 1 \cdot 6 + 0 + 1 \cdot 8)/27 = 2/3`}</M>, which divided by 9 gives{" "}
            <M>{String.raw`2/27`}</M>.</>}
          trap={<>Thinking a resample of three cases can only produce the original test set. Drawing with replacement
            gives any mix, including a perfect score a model never achieved.</>}
        />

        <Worked
          n={2}
          verify="0.8550, 0.9183, 0.8544, 0.9164"
          title="Three ways to read one bootstrap"
          technique="the same resamples give different intervals depending on what you assume about their shape"
          given={<>On your test set the AUC is 0.8854. Its 2,000 resampled AUCs have 2.5% point 0.8525, 97.5% point
            0.9158 and standard deviation 0.0158. Give the percentile interval, the basic interval and the normal
            interval <M>{String.raw`\hat\theta \pm 1.96\,\text{sd}`}</M>.</>}
          read={<>The percentile interval reads the quantiles directly; the basic interval reflects them around the
            estimate; the normal interval uses only the standard deviation.</>}
          plan={<>Basic: <M>{String.raw`[2\hat\theta - q_{0.975},\ 2\hat\theta - q_{0.025}]`}</M>.</>}
          parts={[
            {
              title: <>Percentile</>,
              steps: [
                { do: <>Read off the two points directly.</> },
              ],
              so: <>From 0.8525 to 0.9158</>,
            },
            {
              title: <>Basic</>,
              steps: [
                { do: <>It turns the shape round. If the resamples reach far <em>below</em> the estimate, the truth may lie far <em>above</em> it.</>, math: r`\begin{aligned}2 \cdot 0.8854 - 0.9158 &= 0.8550\\ 2 \cdot 0.8854 - 0.8525 &= 0.9183\end{aligned}` },
              ],
              so: <>From 0.8550 to 0.9183</>,
            },
            {
              title: <>Normal</>,
              steps: [
                { do: <>It only uses the standard deviation.</>, math: r`1.96 \cdot 0.0158 = 0.0310` },
                { do: <>Take it away, and add it.</>, math: r`0.8854 - 0.0310 = 0.8544, \qquad 0.8854 + 0.0310 = 0.9164` },
              ],
              so: <>From 0.8544 to 0.9164</>,
            },
          ]}
          answer={<>Percentile 0.8525 to 0.9158, basic 0.8550 to 0.9183, normal 0.8544 to 0.9164.</>}
          check={<>All three contain the world&rsquo;s 0.9014, and at 500 cases they differ by under 0.003 at either
            end. The differences matter at 30 cases, where the skew is strong.</>}
          trap={<>Assuming the basic interval is the &ldquo;corrected&rdquo; percentile interval. Over the lab&rsquo;s
            test sets it was the worse of the two for the AUC: it covered 90.0% at 100 cases where the percentile interval
            covered 93.5%, and 78% at 30 cases. Turning the shape over moves the interval up, the direction it already erred
            in.</>}
        />

        <Worked
          n={3}
          verify="256, 0.2891"
          title="A swap test you can count by hand"
          technique="cases where the two models agree cannot move under a swap: only the disagreements count"
          given={<>On some test cases two models disagree eight times: only the model is right on 2 of them, only the
            challenger on 6. Elsewhere they agree. How many swap patterns of the eight change the lead, and what is the
            exact two-sided permutation p-value for the challenger&rsquo;s lead of 4 cases?</>}
          read={<>On a case where both are right or both wrong, swapping their verdicts changes nothing. On a
            disagreement, a swap moves one right answer from one model to the other.</>}
          plan={<>Let <M>X</M> be how many of the eight disagreements end up favouring the challenger after swapping:{" "}
            <M>{String.raw`X \sim \text{Binomial}(8, \tfrac12)`}</M> and the lead is <M>{String.raw`X - (8 - X) = 2X - 8`}</M>.</>}
          parts={[
            {
              title: <>The number of patterns</>,
              steps: [
                { do: <>Where the models agree, a swap changes nothing. So only the 8 disagreements matter. Each is swapped or not.</>, math: r`2^8 = 256` },
              ],
              so: <>256</>,
            },
            {
              title: <>The p-value</>,
              steps: [
                { do: <>After swapping, the challenger has <M>{r`X`}</M> of the 8, and the model the other <M>{r`8 - X`}</M>. The lead is</>, math: r`X - (8 - X) = 2X - 8` },
                { do: <>When is it at least 4, in either direction? For <M>{r`X = 6, 7, 8`}</M>, and for <M>{r`X = 2, 1, 0`}</M>.</> },
                { do: <>Count the patterns with <M>{r`X = 0`}</M>, 1 or 2.</>, math: r`\binom80 + \binom81 + \binom82 = 1 + 8 + 28 = 37` },
                { do: <>The other side has just as many.</>, math: r`p = \frac{2 \cdot 37}{256} = \frac{74}{256} = 0.289` },
              ],
              so: <>0.289</>,
            },
          ]}
          answer={<>256 patterns; p = 74/256 = 0.289.</>}
          check={<>McNemar&rsquo;s exact test on 2 against 6 is <M>{String.raw`2P(\text{Binomial}(8, \tfrac12) \le 2) = 0.289`}</M>:
            the same number, because it is the same test.</>}
          trap={<>Counting all <M>{String.raw`2^n`}</M> patterns of the whole test set as different arrangements. They
            are, but the agreements contribute only identical copies; the p-value depends on the disagreements alone.</>}
        />

        <Worked
          n={4}
          verify="0.00133, 17676, 0.001"
          title="How many swaps are enough?"
          technique="a Monte Carlo p-value is a proportion: it has a binomial standard error"
          given={<>The swap test for accuracy on your test set has true p-value near 0.018. With 10,000 random swaps,
            what is the standard error of the estimated p-value? How many swaps bring it to 0.001? With 999 swaps, what
            is the smallest p-value the test can report?</>}
          read={<>Each random swap pattern lands at least as far out as the observed lead with probability <M>p</M>,
            independently.</>}
          plan={<><M>{String.raw`\text{SE} = \sqrt{p(1 - p)/B}`}</M>; invert for <M>B</M>; the smallest p is{" "}
            <M>{String.raw`1/(1 + B)`}</M>.</>}
          parts={[
            {
              title: <>The standard error with 10,000 swaps</>,
              steps: [
                { do: <>The estimated p-value is a share of the swaps. So it has the standard error of a share.</>, math: r`\sqrt{\frac{0.018 \cdot 0.982}{10\,000}} = 0.00133` },
              ],
              so: <>0.00133</>,
            },
            {
              title: <>Swaps for an error of 0.001</>,
              steps: [
                { do: <>Solve the same formula for the number of swaps.</>, math: r`B = \frac{0.018 \cdot 0.982}{0.001^2} = 17\,676` },
              ],
              so: <>17,676</>,
            },
            {
              title: <>The smallest p-value with 999 swaps</>,
              steps: [
                { do: <>The real result counts as one pattern as well. In the best case, no swap reaches it.</>, math: r`\frac{0 + 1}{999 + 1} = 0.001` },
              ],
              so: <>0.001</>,
            },
          ]}
          answer={<>SE 0.00133 at 10,000 swaps; 17,676 swaps for an SE of 0.001; the smallest possible p with 999 swaps is
            0.001.</>}
          check={<>The cell&rsquo;s 0.0164 is <M>{String.raw`(0.0183 - 0.0164)/0.00133 = 1.4`}</M> standard errors from the
            exact value: ordinary Monte Carlo noise.</>}
          trap={<>Reporting a permutation p-value to more digits than the number of permutations supports, or reporting
            p = 0 because no swap reached the observed lead.</>}
        />

        <Practice
          problems={RESAMPLE_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. F1 is for class 1 at the 0.5 threshold, the AUC is the share of (positive,
            negative) pairs the positive wins with ties counting a half, a resample draws <M>n</M> of the <M>n</M> cases
            with replacement, and a permutation p-value is <M>{String.raw`(1 + k)/(1 + B)`}</M>. Take{" "}
            <M>{String.raw`z = 1.96`}</M>. The third band has progressive hints: take the first early and the second
            late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>The bootstrap is a plug-in estimator.</strong> It treats the sample as the population, so it inherits
            the divisor <M>n</M> and its small downward bias.
          </li>
          <li>
            <strong>Expectation adds even when the parts are dependent.</strong> The number of distinct cases in a
            resample is a sum of indicators, and its mean needs nothing about how they depend on each other.
          </li>
          <li>
            <strong>A spread that depends on the level.</strong> When the noise of a score shrinks near a boundary, a
            lucky sample reports both a good score and a small noise, and the interval misses on one side.
          </li>
          <li>
            <strong>Exchangeability makes a rank uniform.</strong> If the observed value is one of <M>{String.raw`B + 1`}</M>{" "}
            interchangeable values, every rank is equally likely, which is all a permutation test needs.
          </li>
        </ul>

        <Proof title="what the bootstrap estimates, and why a permutation test holds its level">
          <p>
            <strong>The ideal bootstrap of a mean.</strong> Let <M>{String.raw`x_1, \dots, x_n`}</M> be the sample with mean{" "}
            <M>{String.raw`\bar x`}</M>. A resample draws <M>{String.raw`X^*_1, \dots, X^*_n`}</M> independently, each
            uniform on the sample, so each has mean <M>{String.raw`\bar x`}</M> and variance{" "}
            <M>{String.raw`\hat\sigma^2 = \tfrac1n \sum (x_i - \bar x)^2`}</M>. Hence
          </p>
          <MathBlock>{String.raw`E^*[\bar X^*] = \bar x, \qquad \text{Var}^*(\bar X^*) = \frac{\hat\sigma^2}{n} = \frac{n - 1}{n} \cdot \frac{s^2}{n}.`}</MathBlock>
          <p>
            With infinitely many resamples the bootstrap standard deviation of a mean is exactly the plug-in standard
            error. For a 0/1 verdict, <M>{String.raw`\hat\sigma^2 = \hat p(1 - \hat p)`}</M> and the binomial standard error
            reappears. For a score that is a smooth function of averages, such as F1, a ratio of counts, the bootstrap
            matches the delta method to first order without anyone working out the derivatives. The AUC is a function
            of pairs, and the same holds for it by a longer argument.
          </p>
          <p>
            <strong>Why the percentile interval can work.</strong> Suppose some increasing transformation{" "}
            <M>g</M> makes <M>{String.raw`g(\hat\theta) - g(\theta)`}</M> symmetric about 0 with a distribution that does
            not depend on <M>{String.raw`\theta`}</M>, and the bootstrap reproduces it:{" "}
            <M>{String.raw`g(\hat\theta^*) - g(\hat\theta)`}</M> has the same law. Then the quantiles of{" "}
            <M>{String.raw`g(\hat\theta^*)`}</M> are <M>{String.raw`g(\hat\theta) \pm c`}</M>, and since{" "}
            <M>g</M> is increasing, the percentile interval for <M>{String.raw`\theta`}</M> is{" "}
            <M>{String.raw`g^{-1}(g(\hat\theta) \pm c)`}</M>, the exact interval, without anyone knowing <M>g</M>. When the
            spread itself depends on <M>{String.raw`\theta`}</M>, no such <M>g</M> exists with a fixed law; BCa estimates
            that dependence (the acceleration) and a median bias, and adjusts which percentiles it reads.
          </p>
          <p>
            <strong>The permutation test&rsquo;s level.</strong> Let <M>{String.raw`T_0`}</M> be the observed statistic and{" "}
            <M>{String.raw`T_1, \dots, T_B`}</M> the statistics from random swap patterns. Under the null the swapped data
            have the same distribution as the observed data, so <M>{String.raw`T_0, T_1, \dots, T_B`}</M> are exchangeable.
            Without ties, the rank of <M>{String.raw`|T_0|`}</M> among them is uniform on <M>{String.raw`1, \dots, B + 1`}</M>,
            so the number <M>k</M> of permuted values at least <M>{String.raw`|T_0|`}</M> is uniform on{" "}
            <M>{String.raw`0, \dots, B`}</M>, and
          </p>
          <MathBlock>{String.raw`P\Big(\frac{1 + k}{1 + B} \le \alpha\Big) = \frac{\lfloor \alpha(1 + B) \rfloor}{1 + B} \le \alpha.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Ties only make <M>k</M> larger, so the inequality survives them. The test is exact for any <M>B</M>, and for
            any statistic: accuracy, F1, AUC, or anything else computed from the two models&rsquo; outputs. For accuracy,
            the statistic changes only on disagreements, each by one case, so the swap distribution is that of{" "}
            <M>{String.raw`2X - m`}</M> with <M>{String.raw`X \sim \text{Binomial}(m, \tfrac12)`}</M> on the <M>m</M>{" "}
            disagreements: McNemar&rsquo;s exact test.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every test on these pages has been one test, run once. In practice a project tries many models, many
            thresholds, many slices of the data, and reports the best. The next page asks what happens to the 5% when
            twenty equally good configurations are tried and the best is reported, why the winner&rsquo;s score is too good, and how the Bonferroni and Holm corrections keep track.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Two models, one test set", href: "/learn/statistical-inference/two-models-one-test-set" },
            { label: "An interval for an accuracy", href: "/learn/statistical-inference/accuracy-intervals" },
            { label: "Estimators, bias and the n − 1", href: "/learn/statistical-inference/estimators-and-bias" },
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/comparing-across-folds", label: "Comparing across folds" }}
          next={{ href: "/learn/statistical-inference/many-comparisons", label: "Many comparisons" }}
        />
      </div>
    </article>
  );
}

const codeOne = `p = model.predict_proba(X_world)[:, 1]      # the model's probability that a case is class 1
pred = (p >= 0.5).astype(int)                # exactly what model.predict returns

def scores(y, p, pred):
    acc = np.mean(pred == y)
    tp = np.sum((pred == 1) & (y == 1))
    fp = np.sum((pred == 1) & (y == 0))
    fn = np.sum((pred == 0) & (y == 1))
    f1 = 2 * tp / (2 * tp + fp + fn)         # a ratio of counts, not an average over cases
    # AUC: the share of (positive, negative) pairs in which the positive gets the higher probability
    rank = np.argsort(np.argsort(p)) + 1.0   # 1 = lowest probability (floats: the sums get large)
    npos = float(y.sum())
    nneg = y.size - npos
    auc = (rank[y == 1].sum() - npos * (npos + 1) / 2) / (npos * nneg)
    return acc, f1, auc

yt, pt, ht = y_world[test], p[test], pred[test]
print("your test set: accuracy {:.4f}, F1 {:.4f}, AUC {:.4f}".format(*scores(yt, pt, ht)))
print(f"  ({np.sum((ht == 1) & (yt == 1))} true positives, {np.sum((ht == 1) & (yt == 0))} false positives,"
      f" {np.sum((ht == 0) & (yt == 1))} false negatives)")
print("the world:     accuracy {:.4f}, F1 {:.4f}, AUC {:.4f}".format(*scores(y_world, p, pred)))`;

const codeOneLib = `from sklearn.metrics import accuracy_score, f1_score, roc_auc_score, confusion_matrix

p = model.predict_proba(X_world)[:, 1]
pred = model.predict(X_world)
yt, pt, ht = y_world[test], p[test], pred[test]
print(f"your test set: accuracy {accuracy_score(yt, ht):.4f}, F1 {f1_score(yt, ht):.4f}, AUC {roc_auc_score(yt, pt):.4f}")
tn, fp, fn, tp = confusion_matrix(yt, ht).ravel()
print(f"  ({tp} true positives, {fp} false positives, {fn} false negatives)")
print(f"the world:     accuracy {accuracy_score(y_world, pred):.4f}, F1 {f1_score(y_world, pred):.4f},"
      f" AUC {roc_auc_score(y_world, p):.4f}")`;

const outOne = `your test set: accuracy 0.8240, F1 0.8308, AUC 0.8854
  (216 true positives, 47 false positives, 41 false negatives)
the world:     accuracy 0.8429, F1 0.8468, AUC 0.9014`;

const codeTwo = `p = model.predict_proba(X_world)[:, 1]
pred = (p >= 0.5).astype(int)
yt, pt, ht = y_world[test], p[test], pred[test]

def scores(y, p, pred):                      # as in the first cell
    tp, fp, fn = (np.sum((pred == a) & (y == b)) for a, b in ((1, 1), (1, 0), (0, 1)))
    rank = np.argsort(np.argsort(p)) + 1.0
    npos = float(y.sum())
    auc = (rank[y == 1].sum() - npos * (npos + 1) / 2) / (npos * (y.size - npos))
    return np.mean(pred == y), 2 * tp / (2 * tp + fp + fn), auc

# the bootstrap: treat your 500 cases as the world, and draw 500 of them WITH replacement, 2,000 times
rng = np.random.default_rng(18)
boot = np.array([scores(yt[i], pt[i], ht[i]) for i in (rng.integers(0, 500, 500) for _ in range(2000))])
point = scores(yt, pt, ht)
for name, v, b in zip(("accuracy", "F1", "AUC"), point, boot.T):
    lo, hi = np.quantile(b, [0.025, 0.975])  # the middle 95% of the 2,000 resampled scores
    print(f"{name:<8} {v:.4f}   bootstrap sd {b.std(ddof=1):.4f}   95% interval {lo:.4f} to {hi:.4f}")
a = point[0]
print(f"the binomial standard error of the accuracy: sqrt(a(1 - a)/500) = {np.sqrt(a * (1 - a) / 500):.4f}")`;

const outTwo = `accuracy 0.8240   bootstrap sd 0.0171   95% interval 0.7880 to 0.8560
F1       0.8308   bootstrap sd 0.0182   95% interval 0.7944 to 0.8643
AUC      0.8854   bootstrap sd 0.0158   95% interval 0.8525 to 0.9158
the binomial standard error of the accuracy: sqrt(a(1 - a)/500) = 0.0170`;

const codeTwoLib = `from scipy.stats import bootstrap, rankdata

p = model.predict_proba(X_world)[:, 1]
pred = model.predict(X_world)
data = (y_world[test], p[test], pred[test])

# statistics written to work along the last axis, so scipy can score all resamples at once
def acc(y, p, h, axis=-1):
    return np.mean(h == y, axis=axis)

def f1(y, p, h, axis=-1):
    tp = np.sum((h == 1) & (y == 1), axis=axis)
    return 2 * tp / (np.sum(h == 1, axis=axis) + np.sum(y == 1, axis=axis))   # 2TP / (predicted 1s + actual 1s)

def auc(y, p, h, axis=-1):
    r = rankdata(p, axis=axis)
    npos = np.sum(y, axis=axis)
    return (np.sum(r * y, axis=axis) - npos * (npos + 1) / 2) / (npos * (y.shape[axis] - npos))

for name, stat in (("accuracy", acc), ("F1", f1), ("AUC", auc)):
    res = bootstrap(data, stat, paired=True, n_resamples=2000, random_state=np.random.default_rng(18))
    ci = res.confidence_interval                  # BCa by default: bias-corrected and accelerated
    print(f"{name:<8} {stat(*data):.4f}   bootstrap sd {res.standard_error:.4f}"
          f"   95% BCa interval {ci.low:.4f} to {ci.high:.4f}")`;

const outTwoLib = `accuracy 0.8240   bootstrap sd 0.0171   95% BCa interval 0.7880 to 0.8540
F1       0.8308   bootstrap sd 0.0182   95% BCa interval 0.7938 to 0.8637
AUC      0.8854   bootstrap sd 0.0158   95% BCa interval 0.8497 to 0.9136`;

const codeThree = `from scipy.stats import rankdata

y = y_world[test]
pm = model.predict_proba(X_world[test])[:, 1]        # the model's probabilities on your 500 cases
pc = challenger.predict_proba(X_world[test])[:, 1]   # the challenger's (a tree: only a few distinct values)

def scores(p):                                       # accuracy, F1 and AUC for rows of probabilities
    h = p > 0.5
    tp = np.sum(h & (y == 1), axis=-1)
    r = rankdata(p, axis=-1)                         # tied probabilities share a rank
    npos = y.sum()
    auc = (np.sum(r * y, axis=-1) - npos * (npos + 1) / 2) / (npos * (y.size - npos))
    return np.stack([np.mean(h == y, axis=-1), 2 * tp / (h.sum(-1) + npos), auc])

lead = scores(pc) - scores(pm)
# under "no difference", which model produced which column on a case is a coin flip: swap at random
rng = np.random.default_rng(1)
swap = rng.random((10000, y.size)) < 0.5
null = scores(np.where(swap, pm, pc)) - scores(np.where(swap, pc, pm))
p = (1 + np.sum(np.abs(null) >= np.abs(lead)[:, None] - 1e-12, axis=1)) / (1 + 10000)
for name, d, nd, pv in zip(("accuracy", "F1", "AUC"), lead, null, p):
    print(f"{name:<8} challenger's lead {100 * d:+.2f} points;  swaps reach it {np.sum(np.abs(nd) >= abs(d) - 1e-12):>4} times"
          f" in 10,000;  p = {pv:.4f}")`;

const outThree = `accuracy challenger's lead +3.80 points;  swaps reach it  163 times in 10,000;  p = 0.0164
F1       challenger's lead +4.07 points;  swaps reach it   55 times in 10,000;  p = 0.0056
AUC      challenger's lead +0.51 points;  swaps reach it 7084 times in 10,000;  p = 0.7084`;

const codeThreeLib = `from scipy.stats import permutation_test, rankdata, binomtest

y = y_world[test]
pm = model.predict_proba(X_world[test])[:, 1]
pc = challenger.predict_proba(X_world[test])[:, 1]

def acc(p, axis=-1):
    return np.mean((p > 0.5) == y, axis=axis)

def f1(p, axis=-1):
    h = p > 0.5
    tp = np.sum(h & (y == 1), axis=axis)
    return 2 * tp / (h.sum(axis) + y.sum())

def auc(p, axis=-1):
    r = rankdata(p, axis=axis)
    npos = y.sum()
    return (np.sum(r * y, axis=axis) - npos * (npos + 1) / 2) / (npos * (y.size - npos))

for name, f in (("accuracy", acc), ("F1", f1), ("AUC", auc)):
    # permutation_type="samples": swap the two values WITHIN each case, the paired test
    res = permutation_test((pc, pm), lambda a, b, axis=-1: f(a, axis) - f(b, axis), permutation_type="samples",
                           vectorized=True, n_resamples=9999, random_state=np.random.default_rng(1))
    print(f"{name:<8} challenger's lead {100 * res.statistic:+.2f} points, p = {res.pvalue:.4f}")
b = np.sum(((pm > 0.5) == y) & ((pc > 0.5) != y))
c = np.sum(((pm > 0.5) != y) & ((pc > 0.5) == y))
print(f"exact McNemar on the {b + c} disagreements: p = {binomtest(c, b + c).pvalue:.4f}")`;

const outThreeLib = `accuracy challenger's lead +3.80 points, p = 0.0160
F1       challenger's lead +4.07 points, p = 0.0042
AUC      challenger's lead +0.51 points, p = 0.7222
exact McNemar on the 59 disagreements: p = 0.0183`;
