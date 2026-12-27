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
import BesselLab from "@/components/labs/BesselLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { ESTIMATOR_PROBLEMS } from "@/content/inference/estimators";

const r = String.raw;
export const metadata = {
  title: "Estimators, bias and the n − 1 — Manifold",
  description:
    "An estimator is a recipe applied to a random sample, so it can be judged over every sample it might get. Dividing by n averages (n − 1)/n of the true variance, measured here on a world of 100,000 cases and proved in three lines; dividing by n − 1 fixes it. Yet unbiased is not the same as accurate, the square root undoes the fix, and training error is the same bias at a larger scale. Four worked examples, then thirteen problems with complete solutions.",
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

export default function EstimatorsAndBiasPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Estimators, bias and the <span style={{ whiteSpace: "nowrap" }}>n − 1</span></>}
        intro={<>On the last page numpy and pandas returned two different variances for the same 500 losses, 0.42414
          and 0.42499. Neither is a mistake. Each is a recipe for guessing the variance of every case the model will
          meet from the 500 it happened to be tested on, and a recipe can be judged, not on one sample, where luck
          decides, but on all the samples it could have been given. Judged that way, numpy&rsquo;s recipe comes up
          short by an amount you can predict exactly, for a reason that takes three lines.</>}
      />

      <div className="lesson">
        <h2>A recipe, judged over every sample</h2>
        <p>
          A number computed from a sample to stand in for a property of the population is an{" "}
          <strong>estimator</strong>. The sample mean estimates the population mean; a test accuracy estimates the
          accuracy on every future case; the variance of 500 losses estimates the variance of the losses over the
          whole world. The sample is random, so the estimate is random too. It has a sampling distribution, exactly
          like the test score on the <Link href="/learn/statistical-inference" style={link}>first page</Link>, and the
          question to ask about a recipe is not whether it was right this time but where it lands across all the
          samples it might get.
        </p>
        <p>
          Real data never lets you ask that, because the population is out of reach. This world does. Compute the loss
          on all 100,000 cases and the true variance is simply there; then draw as many samples as you like, apply
          both recipes to each, and see where each one lands on average.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeRepeat} withLibrary={codeRepeatLib} />
        <CodeOutput label="output · both tabs print this">{outRepeat}</CodeOutput>

        <p>
          Read the middle column first. <strong>Dividing by <M>{String.raw`n-1`}</M>, the estimates average out at the
          truth</strong>, at every sample size, give or take a percent of noise (these losses have long tails, so even
          100,000 samples leave some wobble). Dividing by <M>n</M>, they average a fixed fraction of the truth: half at
          2, four-fifths at 5, and in general <M>{String.raw`(n-1)/n`}</M>, within the same noise. The two columns are
          not separate experiments. On every sample the recipes differ by exactly the factor{" "}
          <M>{String.raw`n/(n-1)`}</M>, so the only question is which of them is centred on the truth, and the table
          answers it.
        </p>
        <p>
          Your own test set is no help in deciding. Its two estimates are 0.42414 and 0.42499 against a truth of
          0.42301, so on this one sample the divide-by-<M>n</M> recipe happened to be closer. One draw is luck; a
          recipe&rsquo;s character only shows over many.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            An <strong>estimator</strong> <M>{String.raw`\hat\theta`}</M> is a rule that turns a sample into a guess at a
            population quantity <M>{String.raw`\theta`}</M>. Over repeated samples:
          </p>
          <p>
            <strong>Bias</strong> <M>{String.raw`= \mathbb E[\hat\theta] - \theta`}</M>. The estimator is{" "}
            <strong>unbiased</strong> if its bias is zero whatever <M>{String.raw`\theta`}</M> is.{" "}
            <strong>Mean squared error</strong>{" "}
            <M>{String.raw`= \mathbb E[(\hat\theta - \theta)^2] = \text{bias}^2 + \operatorname{Var}(\hat\theta)`}</M>.
            It is <strong>consistent</strong> if, as <M>n</M> grows, it lands within any distance you name of{" "}
            <M>{String.raw`\theta`}</M> with probability approaching one.
          </p>
          <p>For <M>n</M> independent draws with mean <M>{String.raw`\mu`}</M> and variance <M>{String.raw`\sigma^2`}</M>:</p>
          <MathBlock>{String.raw`\begin{gathered} \mathbb E[\bar x] = \mu, \\ \mathbb E\Big[\tfrac1n \textstyle\sum (x_i - \bar x)^2\Big] = \frac{n-1}{n}\,\sigma^2, \\ s^2 = \frac{1}{n-1}\textstyle\sum (x_i - \bar x)^2 \ \text{ has } \ \mathbb E[s^2] = \sigma^2. \end{gathered}`}</MathBlock>
          <p>
            Dividing by <M>{String.raw`n-1`}</M> instead of <M>n</M> is <strong>Bessel&rsquo;s correction</strong>. From
            here on <M>{String.raw`s^2`}</M> means the <M>{String.raw`n-1`}</M> version, the <strong>sample
            variance</strong>, and <M>{String.raw`\hat\sigma^2`}</M> the <M>n</M> version. The last page, which only
            described its sample, wrote <M>{String.raw`s^2`}</M> for the second.
          </p>
        </div>

        <h2>Where the missing variance goes</h2>
        <p>
          The variance is about distances from the population mean <M>{String.raw`\mu`}</M>. That is unknown, so the
          recipe measures from the sample mean <M>{String.raw`\bar x`}</M> instead, and <M>{String.raw`\bar x`}</M> is
          not just any stand-in. It is computed from these very values, and it is the point that makes their squared
          distances as small as they can be, which is how the{" "}
          <Link href="/learn/statistical-inference/describing-a-sample" style={link}>last page</Link> characterised the
          mean. Measured from anywhere else, including the true <M>{String.raw`\mu`}</M>, the squared distances add up
          to more. How much more is the last page&rsquo;s identity with the constant set to <M>{String.raw`\mu`}</M>:
        </p>
        <MathBlock>{String.raw`\sum (x_i - \mu)^2 = \sum (x_i - \bar x)^2 + n(\bar x - \mu)^2.`}</MathBlock>
        <p>
          Now average over samples. Each <M>{String.raw`(x_i - \mu)^2`}</M> averages <M>{String.raw`\sigma^2`}</M>, by
          the definition of <M>{String.raw`\sigma^2`}</M>, so the left side averages <M>{String.raw`n\sigma^2`}</M>. The
          last term is <M>n</M> times the squared miss of the sample mean, and that averages{" "}
          <M>{String.raw`n \cdot \sigma^2/n = \sigma^2`}</M>, because the variance of a sample mean is{" "}
          <M>{String.raw`\sigma^2/n`}</M>, the square of the first page&rsquo;s standard error. So
        </p>
        <MathBlock>{String.raw`\mathbb E\Big[\sum (x_i - \bar x)^2\Big] = n\sigma^2 - \sigma^2 = (n-1)\,\sigma^2.`}</MathBlock>
        <p>
          Divide by <M>n</M> and the recipe is short by exactly the variance of the sample mean. Divide by{" "}
          <M>{String.raw`n-1`}</M> and it is right. That is the whole proof, and it assumed nothing about the shape of
          the data, only independent draws with a variance, which is why the long-tailed losses obey it as exactly as
          any other data would.
        </p>
        <p>
          There is a second way to see the <M>{String.raw`n-1`}</M>. The <M>n</M> distances from{" "}
          <M>{String.raw`\bar x`}</M> always add to zero, so once you know <M>{String.raw`n-1`}</M> of them the last is
          fixed: only <M>{String.raw`n-1`}</M> are free to vary. That count is the <strong>degrees of freedom</strong>,
          and the rule it suggests holds up: every number fitted to a sample before measuring spread around it costs
          one. If the mean is known in advance and you measure from <M>{String.raw`\mu`}</M> itself, nothing was
          fitted, and dividing by <M>n</M> is unbiased.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Draw thousands of samples of 5 losses from the world and compute each one&rsquo;s variance the
            unbiased way, dividing by <M>{String.raw`n-1`}</M>. In what share of the samples does the estimate come
            out below the true variance?</>}
          options={["About half", "About a quarter", "About three-quarters", "Almost none"]}
          nudge="Locked in. Keep the size at 5, draw 10,000, and read the last tile."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>At 5, draw 10,000 samples. Then try 2 and 30. Then switch to standard deviation and draw again
            at 5, and watch where both lines settle.</>}
          insight={<>Dividing by <M>n</M> settles near the dashed line, <M>{String.raw`(n-1)/n`}</M> of the truth, at
            every size; dividing by <M>{String.raw`n-1`}</M> settles near the truth, within a percent or two of wobble
            even at 50,000 samples, because these losses have long tails. Yet at 5 the unbiased recipe comes out low on
            about three samples in four. It is right on average because the occasional sample that catches a huge loss
            overshoots several times over. The strip shows the mechanism on every draw: the squared
            distances from the sample&rsquo;s own mean are smaller than those from the true mean, by exactly{" "}
            <M>{String.raw`n(\bar x - \mu)^2`}</M>. And in standard-deviation mode both lines settle below the truth.</>}
        >
          <BesselLab />
        </LabFrame>

        <h2>Unbiased is a promise about the average</h2>
        <p>
          Being right on average is one virtue and being close is another, and they are measured differently. The mean
          squared error, the average squared distance from the truth, splits into the two sources of error:{" "}
          <strong>bias squared plus variance</strong> (the proof is at the bottom of the page, and it is the same
          algebra as the identity above). A recipe can trade one for the other, and on these losses the trade goes
          against unbiasedness:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeMse} />
        <CodeOutput>{outMse}</CodeOutput>

        <p>
          Dividing by 4 is unbiased, and its mean squared error is the largest of the three. Dividing by 6 is biased low
          by a third of the truth, and its error is less than half as large, because shrinking every estimate shrinks
          the enormous ones most. The last column is the lab&rsquo;s surprise in numbers: even the unbiased recipe
          lands below the truth on 77% of samples. A typical sample of five holds no large loss and badly understates
          the spread: the median estimate is about a quarter of the truth. The fifth or so of samples that do catch
          one land above it by more than three times on average, and that is what pulls the average back up.
        </p>
        <p>
          So which divisor is right? It depends on what the number is for. <M>{String.raw`n-1`}</M> is the one the
          intervals and tests of the coming chapters are built on: the t and chi-squared tables assume it, so use it
          whenever a variance feeds a standard error, an interval or a test. If you want the single guess most likely
          to be close, a larger divisor can do better; for normal data the best multiple of{" "}
          <M>{String.raw`\sum(x_i - \bar x)^2`}</M> divides by <M>{String.raw`n+1`}</M> (worked example 4 and problem
          11). And a deliberate bias that buys a large cut in variance is a familiar move in machine learning:{" "}
          <Link href="/learn/regularized-regression/why-shrinkage-beats-ols" style={link}>ridge regression</Link>{" "}
          shrinks every coefficient toward zero for exactly this reason.
        </p>

        <h2>Consistency: the bias that goes away</h2>
        <p>
          Both recipes share the property that matters most for large samples. The bias of{" "}
          <M>{String.raw`\hat\sigma^2`}</M> is <M>{String.raw`-\sigma^2/n`}</M>, and the variance of both shrinks as{" "}
          <M>n</M> grows, so the mean squared error of each goes to zero, and an estimator whose mean squared error goes
          to zero is consistent (proof below). The two differ by the factor <M>{String.raw`n/(n-1)`}</M>: 1.25 at 5,
          1.11 at 10, 1.002 at 500. That is why the last page&rsquo;s 500 losses gave 0.42414 and 0.42499, two numbers
          0.2% apart.
        </p>
        <p>
          Unbiased and consistent are different promises, and an estimator can keep either without the other. Estimate{" "}
          <M>{String.raw`\mu`}</M> by the first value in the sample, <M>{String.raw`x_1`}</M>, and you are unbiased,
          since <M>{String.raw`\mathbb E[x_1] = \mu`}</M>, but more data never helps, because the estimate never looks
          past one value. In machine learning that is the score of a single training run with a single random seed: an
          unbiased estimate of the average over seeds, with all the noise of one draw. Worked example 3 sets four such
          estimators side by side.
        </p>
        <p>
          The divisor matters where <M>n</M> is small, and in machine learning <M>n</M> is small in exactly the places a
          spread gets computed: five or ten fold scores, a handful of seeds, a few repeated runs. With five folds, the
          standard deviation dividing by <M>n</M> is 11% smaller than dividing by <M>{String.raw`n-1`}</M>, since{" "}
          <M>{String.raw`\sqrt{4/5} = 0.894`}</M>.
        </p>

        <Callout color={MINT} title="Who divides by what">
          <ul style={{ margin: 0, lineHeight: 1.7 }}>
            <li>
              numpy&rsquo;s <code>var</code> and <code>std</code> divide by <M>n</M> unless you pass{" "}
              <code>ddof=1</code>. That includes <code>scores.std()</code> on the array{" "}
              <code>cross_val_score</code> returns.
            </li>
            <li>
              pandas&rsquo; <code>.var()</code> and <code>.std()</code>, Python&rsquo;s <code>statistics.variance</code>{" "}
              and <code>stdev</code>, R&rsquo;s <code>var</code> and <code>sd</code>, and Excel&rsquo;s{" "}
              <code>STDEV.S</code> divide by <M>{String.raw`n-1`}</M>.
            </li>
            <li>
              scikit-learn&rsquo;s <code>StandardScaler</code> divides by <M>n</M>, which on a training set of
              thousands makes no visible difference.
            </li>
          </ul>
        </Callout>

        <h2>The square root takes the correction back</h2>
        <p>
          Reports usually quote a standard deviation rather than a variance, and the natural move is to take the square
          root of the unbiased <M>{String.raw`s^2`}</M>. The result is not unbiased. A square root bends: averaging
          and then taking the root gives more than taking roots and then averaging, so{" "}
          <M>{String.raw`\mathbb E[s] \le \sqrt{\mathbb E[s^2]} = \sigma`}</M>, with equality only if <M>s</M> never
          varies. How far below depends on how much <M>{String.raw`s^2`}</M> varies, and so, unlike the{" "}
          <M>{String.raw`(n-1)/n`}</M>, on the shape of the data:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeSd} />
        <CodeOutput>{outSd}</CodeOutput>

        <p>
          For normal data the shortfall is 6% at five values and under 1% at thirty. For these losses it is 28% at
          five: a few huge values make <M>{String.raw`s^2`}</M> very noisy, and the noisier it is, the further the root
          pulls its average down. No single divisor fixes the standard deviation for every shape of data, and nobody
          tries. The intervals of the coming chapters account for the noise in <M>s</M> instead of correcting its
          average, and that is the job Student&rsquo;s t was invented for.
        </p>

        <h2>Training error is the same bias, bigger</h2>
        <p>
          The sample mean is the simplest model there is: one fitted number. The distances from it are its residuals,
          and they came out too small because the number was fitted to the same data they were measured on. Every model
          does this. Fit <M>{String.raw`p + 1`}</M> numbers by least squares and the residual sum of squares comes up
          short by <M>{String.raw`(p+1)\,\sigma^2`}</M>, so the unbiased estimate of the noise divides by{" "}
          <M>{String.raw`n - p - 1`}</M> (problem 6, and the proof below), the same{" "}
          <M>{String.raw`n - p - 1`}</M> that appears in{" "}
          <Link href="/learn/linear-regression/r-squared-and-adjusted" style={link}>adjusted R²</Link>. Fit a tree and
          there is no formula at all:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTrain} />
        <CodeOutput>{outTrain}</CodeOutput>

        <p>
          The more a tree is allowed to fit, the better its training score and the wider the gap: the unlimited tree is
          right on every training row and on 83.4% of the world. The logistic regression&rsquo;s gap even comes out
          negative. With 11 fitted numbers and 2,000 rows its optimism is smaller than the luck of which 2,000 rows it
          trained on; an accuracy measured on 2,000 cases has a standard error of about 0.008. This is the{" "}
          <M>{String.raw`n-1`}</M> problem with no <M>{String.raw`n-1`}</M> to fix it, and it is why a model is scored
          on <Link href="/learn/model-selection/train-validation-test" style={link}>data it never saw</Link>.
        </p>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.85, 0.0141, 0.0158"
          title="Five fold scores, two standard deviations"
          technique="sum the squared distances once; the two recipes differ only in the divisor"
          given={<>Five-fold cross-validation gives accuracies 0.84, 0.86, 0.83, 0.87 and 0.85. Report the mean, and
            the standard deviation of the fold scores computed both ways.</>}
          read={<>Two recipes and one sum of squares. The question underneath is which standard deviation belongs in
            the report.</>}
          plan={<>Compute the mean, the distances from it and their squares once. Divide by 5 for{" "}
            <M>{String.raw`\hat\sigma^2`}</M> and by 4 for <M>{String.raw`s^2`}</M>, then take roots. <em>The
            alternative</em> of calling a library twice gives the same numbers and hides which divisor each used,
            which is the point at issue.</>}
          parts={[
            {
              title: <>The mean</>,
              steps: [
                { do: <>Add up the five scores, and divide.</>, math: r`\frac{0.84 + 0.86 + 0.83 + 0.87 + 0.85}{5} = \frac{4.25}{5} = 0.85` },
              ],
              so: <>0.85</>,
            },
            {
              title: <>The two standard deviations</>,
              steps: [
                { do: <>Write down the distances from the mean.</>, math: r`-0.01, \; 0.01, \; -0.02, \; 0.02, \; 0` },
                { do: <>Square them, and add.</>, math: r`0.0001 + 0.0001 + 0.0004 + 0.0004 + 0 = 0.001` },
                { do: <>Divide by 5, and take the root.</>, math: r`\sqrt{\frac{0.001}{5}} = \sqrt{0.0002} = 0.0141` },
                { do: <>Divide by 4 instead, and take the root.</>, math: r`\sqrt{\frac{0.001}{4}} = \sqrt{0.00025} = 0.0158` },
              ],
              so: <>0.0141 and 0.0158. Report the second, since the five folds stand for many more.</>,
            },
          ]}
          answer={<>Mean 0.85; standard deviation 0.0141 dividing by <M>n</M>, 0.0158 dividing by{" "}
            <M>{String.raw`n-1`}</M>. Report the second: the folds are a sample, and the spread you want is the one
            you would see over many.</>}
          check={<>The ratio <M>{String.raw`0.0158/0.0141 = 1.12`}</M> is <M>{String.raw`\sqrt{5/4}`}</M>, as it must
            be when the variances differ by the factor <M>{String.raw`5/4`}</M>.</>}
          trap={<>Writing <code>scores.std()</code> and reporting &ldquo;0.85 ± 0.014&rdquo;. numpy divides by{" "}
            <M>n</M> unless told <code>ddof=1</code>, so the spread is understated by 11%. Fold scores have a deeper
            problem too, that they share training data and are not independent; the last chapter deals with it.
            Dividing correctly is necessary, not sufficient.</>}
        />

        <Worked
          n={2}
          verify="0.1324, 0.1059, 0.1321"
          title="Is the plug-in variance of an accuracy biased?"
          technique="a 0/1 sample's divide-by-n variance is p̂(1 − p̂); take expectations with E[p̂²] = Var p̂ + p²"
          given={<>Score each case 1 if the model is right and 0 if not. In the world, a fraction{" "}
            <M>{String.raw`p = 0.84293`}</M> of cases score 1. Find the true variance of one case&rsquo;s score, and
            the average of <M>{String.raw`\hat p(1-\hat p)`}</M> over test sets of 5 cases and of 500.</>}
          read={<><M>{String.raw`\hat p(1-\hat p)`}</M> is what the first page put under the square root of the
            plug-in standard error. Is it a fair estimate of <M>{String.raw`p(1-p)`}</M>?</>}
          plan={<>First notice what <M>{String.raw`\hat p(1-\hat p)`}</M> is: the variance of the <M>n</M> zeros and
            ones, dividing by <M>n</M> (their mean is <M>{String.raw`\hat p`}</M>, and so is the mean of their squares,
            since <M>{String.raw`0^2 = 0`}</M> and <M>{String.raw`1^2 = 1`}</M>). So the page&rsquo;s result predicts
            the answer. Derive it directly anyway. <em>The alternative</em>, averaging over every possible test set,
            gives the same numbers and takes far longer.</>}
          parts={[
            {
              title: <>The true variance</>,
              steps: [
                { do: <>A score that’s 1 with chance <M>{r`p`}</M> and 0 otherwise has the variance <M>{r`p(1 - p)`}</M>.</>, math: r`0.84293 \cdot 0.15707 = 0.1324` },
              ],
              so: <>0.1324</>,
            },
            {
              title: <>The average of the estimate</>,
              steps: [
                { do: <>Multiply out what you want to average.</>, math: r`\hat p(1 - \hat p) = \hat p - \hat p^2` },
                { do: <>On average, <M>{r`\hat p`}</M> is <M>{r`p`}</M>. For <M>{r`\hat p^2`}</M>, use that a mean square is the variance plus the squared mean.</>, math: r`E[\hat p^2] = \frac{p(1 - p)}{n} + p^2` },
                { do: <>Put both in.</>, math: r`E[\hat p - \hat p^2] = p - p^2 - \frac{p(1 - p)}{n}` },
                { do: <><M>{r`p - p^2`}</M> is <M>{r`p(1 - p)`}</M>. So take that out.</>, math: r`E[\hat p(1 - \hat p)] = p(1 - p)\left(1 - \frac1n\right)`, why: <>On average, the estimate is too small by the share <M>{r`\tfrac1n`}</M>.</> },
                { do: <>With 5 cases:</>, math: r`0.1324 \cdot \frac45 = 0.1059` },
                { do: <>With 500 cases:</>, math: r`0.1324 \cdot \frac{499}{500} = 0.1321` },
              ],
              so: <>0.1059 and 0.1321</>,
            },
          ]}
          answer={<>The true variance is 0.1324. <M>{String.raw`\hat p(1-\hat p)`}</M> averages 0.1059 on 5 cases and
            0.1321 on 500: short by a fifth, then by a fifth of a percent.</>}
          check={<>It is Bessel&rsquo;s result again, as it had to be: the 0/1 scores are just another population,
            and the result never asked about shape. The fix is the same as well,{" "}
            <M>{String.raw`n\,\hat p(1-\hat p)/(n-1)`}</M>.</>}
          trap={<>Worrying about it at 500 cases. The first page&rsquo;s standard error{" "}
            <M>{String.raw`\sqrt{\hat p(1-\hat p)/n}`}</M> inherits the bias, but at 500 its square is 0.2% low, far
            below the noise in the estimate itself. The bias bites on tiny samples: a rate measured on ten cases, or a
            leaf of a decision tree (problem 13).</>}
        />

        <Worked
          n={3}
          verify="0.04, 4, 0.0396, 0.0401"
          title="Four ways to estimate a mean"
          technique="a linear estimator Σaᵢxᵢ + b has bias μ(Σaᵢ − 1) + b and variance σ²Σaᵢ²; then MSE = bias² + variance"
          given={<>From <M>{String.raw`n = 100`}</M> independent draws with mean <M>{String.raw`\mu = 2`}</M> and
            variance <M>{String.raw`\sigma^2 = 4`}</M>, four estimators of <M>{String.raw`\mu`}</M>: the sample mean{" "}
            <M>{String.raw`\bar x`}</M>; the first value <M>{String.raw`x_1`}</M>; the sum divided by{" "}
            <M>{String.raw`n+1`}</M>; and <M>{String.raw`\bar x + 1/n`}</M>. Find each one&rsquo;s mean squared error,
            and say which are unbiased and which consistent.</>}
          read={<>Four recipes and two properties that are easy to confuse. The numbers make the difference
            concrete.</>}
          plan={<>Every one of them is a weighted sum of the data plus a constant, so one rule gives every bias and
            every variance, and the mean squared error combines them. Consistency is then a question about what
            happens to both as <M>n</M> grows.</>}
          parts={[
            {
              title: <>The mean squared errors</>,
              steps: [
                { do: <>For every estimator, it’s the bias squared plus the variance.</> },
                { do: <><strong>The sample mean.</strong> On average it’s right, and its variance is <M>{r`\sigma^2 : n`}</M>.</>, math: r`0^2 + \frac{4}{100} = 0.04` },
                { do: <><strong>The first value.</strong> On average it’s right too, but a single value has the whole variance.</>, math: r`0^2 + 4 = 4` },
                { do: <><strong>The sum over <M>{r`n + 1`}</M>.</strong> That’s the sample mean times <M>{r`\tfrac{100}{101}`}</M>. So its average is a bit below 2.</>, math: r`\text{bias} = 2 \cdot \frac{100}{101} - 2 = -0.0198` },
                { do: <>A factor in front goes into the variance squared.</>, math: r`\text{variance} = \left(\frac{100}{101}\right)^2 \cdot 0.04 = 0.0392` },
                { do: <>Together:</>, math: r`0.0198^2 + 0.0392 = 0.0396` },
                { do: <><strong>The sample mean plus <M>{r`\tfrac1n`}</M>.</strong> The bias is 0.01, and adding a constant doesn’t change the variance.</>, math: r`0.01^2 + 0.04 = 0.0401` },
              ],
              so: <>0.04, 4, 0.0396 and 0.0401</>,
            },
            {
              title: <>Unbiased or consistent?</>,
              steps: [
                { do: <>Unbiased means that the bias is 0. That’s true of the first two.</> },
                { do: <>Consistent means that the error goes to 0 as <M>{r`n`}</M> grows. For the first value it stays at 4, however large <M>{r`n`}</M> is. For the other three, bias and variance both go to 0.</> },
              ],
              so: <>Unbiased: the sample mean and the first value. Consistent: all but the first value.</>,
            },
          ]}
          answer={<>Mean squared errors: <M>{String.raw`\bar x`}</M> 0.04, <M>{String.raw`x_1`}</M> 4, the sum over{" "}
            <M>{String.raw`n+1`}</M> 0.0396, <M>{String.raw`\bar x + 1/n`}</M> 0.0401. Unbiased:{" "}
            <M>{String.raw`\bar x`}</M> and <M>{String.raw`x_1`}</M>. Consistent: all except <M>{String.raw`x_1`}</M>.</>}
          check={<>As <M>n</M> grows the third and fourth lose their biases, <M>{String.raw`\mu/(n+1)`}</M> and{" "}
            <M>{String.raw`1/n`}</M>, and every variance falls like <M>{String.raw`1/n`}</M> except{" "}
            <M>{String.raw`x_1`}</M>&rsquo;s, which stays at 4 for ever.</>}
          trap={<>Treating &ldquo;unbiased&rdquo; as the mark of a good estimator. <M>{String.raw`x_1`}</M> is unbiased
            and a hundred times worse than <M>{String.raw`\bar x`}</M>; the shrunk mean is biased and slightly better.
            The score of one training run with one seed is an <M>{String.raw`x_1`}</M>.</>}
        />

        <Worked
          n={4}
          verify="0.5, 0.36, 0.3333"
          title="Which divisor is most accurate?"
          technique="MSE = bias² + variance, with the bias and variance of Q/d read off the mean and variance of Q"
          given={<>For normal data, <M>{String.raw`Q = \sum (x_i - \bar x)^2`}</M> has mean{" "}
            <M>{String.raw`(n-1)\sigma^2`}</M> and variance <M>{String.raw`2(n-1)\sigma^4`}</M>; the chi-squared page
            shows why. With <M>{String.raw`n = 5`}</M>, compare the mean squared errors of <M>{String.raw`Q/4`}</M>,{" "}
            <M>{String.raw`Q/5`}</M> and <M>{String.raw`Q/6`}</M> as estimates of <M>{String.raw`\sigma^2`}</M>, in units
            of <M>{String.raw`\sigma^4`}</M>.</>}
          read={<>The unbiased recipe against two biased ones, judged on closeness rather than on average.</>}
          plan={<>Each candidate is <M>{String.raw`Q/d`}</M>, with mean <M>{String.raw`4\sigma^2/d`}</M>, so bias{" "}
            <M>{String.raw`(4/d - 1)\sigma^2`}</M>, and variance <M>{String.raw`8\sigma^4/d^2`}</M>. Add bias squared and
            variance. <em>The alternative</em>, simulating normal samples, gives the same ranking with noise on
            top.</>}
          steps={[
            { do: <>Work in units of <M>{r`\sigma^2`}</M> and <M>{r`\sigma^4`}</M>. With <M>{r`n = 5`}</M>, <M>{r`Q`}</M> has the mean 4 and the variance <M>{r`2 \cdot 4 = 8`}</M>.</> },
            { do: <>Divide <M>{r`Q`}</M> by some number <M>{r`d`}</M>. Then its mean is <M>{r`\tfrac4d`}</M>, and its variance is <M>{r`\tfrac{8}{d^2}`}</M>. The bias is the mean minus 1.</>, math: r`\text{error} = \left(\frac4d - 1\right)^2 + \frac{8}{d^2}` },
            { do: <><strong>d = 4.</strong></>, math: r`0^2 + \frac{8}{16} = 0.5`, why: <>No bias, so all of it is variance.</> },
            { do: <><strong>d = 5.</strong></>, math: r`\left(\frac45 - 1\right)^2 + \frac{8}{25} = 0.04 + 0.32 = 0.36`, why: <>A little bias, and a lot less variance.</> },
            { do: <><strong>d = 6.</strong></>, math: r`\left(\frac46 - 1\right)^2 + \frac{8}{36} = 0.1111 + 0.2222 = 0.3333`, why: <>More bias, and still a smaller error.</> },
          ]}
          answer={<>In units of <M>{String.raw`\sigma^4`}</M>: 0.5 for <M>{String.raw`Q/4`}</M>, 0.36 for{" "}
            <M>{String.raw`Q/5`}</M>, 0.3333 for <M>{String.raw`Q/6`}</M>. The most biased of the three is the most
            accurate.</>}
          check={<>The world&rsquo;s losses, which are far from normal, rank the three the same way in the code above
            (0.849, 0.551, 0.398), and further apart, because their long tails make the variance term larger. Problem
            11 shows that <M>{String.raw`n+1`}</M> is the best divisor of all for normal data.</>}
          trap={<>Concluding that <M>{String.raw`n+1`}</M> is the right divisor. It gives the closest single guess, for
            normal data, among multiples of <M>Q</M>. Intervals and tests need the unbiased <M>{String.raw`s^2`}</M>,
            because the tables they read from are built on it, so the <M>{String.raw`n-1`}</M> stays.</>}
        />

        <Practice
          problems={ESTIMATOR_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>{String.raw`s^2`}</M> divides by <M>{String.raw`n-1`}</M> and{" "}
            <M>{String.raw`\hat\sigma^2`}</M> by <M>n</M>. The third band has progressive hints: take the first early
            and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Find what the recipe averages, then undo it.</strong> Bessel&rsquo;s correction is this move:{" "}
            <M>{String.raw`\sum(x_i - \bar x)^2`}</M> averages <M>{String.raw`(n-1)\sigma^2`}</M>, so divide by{" "}
            <M>{String.raw`n-1`}</M>. The ticket problem makes the same move with a maximum, and symmetry gives the
            average.
          </li>
          <li>
            <strong>Mean squared error is a quadratic in any scale factor.</strong> Multiply an estimator by <M>c</M>,
            write bias squared plus variance as a function of <M>c</M>, and minimise. The best <M>c</M> usually depends
            on the unknown you are estimating, which is why shrinkage always comes with a tuning knob.
          </li>
          <li>
            <strong>Spot the variance in disguise.</strong> <M>{String.raw`\hat p(1-\hat p)`}</M> is the
            divide-by-<M>n</M> variance of 0/1 data, and two-class Gini impurity is twice it. Anything that is secretly{" "}
            <M>{String.raw`\hat\sigma^2`}</M> inherits the <M>{String.raw`(n-1)/n`}</M>.
          </li>
        </ul>

        <Proof title="the bias–variance split, consistency, and the n − p − 1">
          <p>
            <strong>Mean squared error is bias squared plus variance.</strong> Write{" "}
            <M>{String.raw`\hat\theta - \theta = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta - \theta)`}</M>,
            square, and take expectations:
          </p>
          <MathBlock>{String.raw`\mathbb E(\hat\theta - \theta)^2 = \operatorname{Var}\hat\theta + 2(\mathbb E\hat\theta - \theta)\,\mathbb E[\hat\theta - \mathbb E\hat\theta] + (\mathbb E\hat\theta - \theta)^2 = \operatorname{Var}\hat\theta + \text{bias}^2,`}</MathBlock>
          <p>
            because <M>{String.raw`\mathbb E[\hat\theta - \mathbb E\hat\theta] = 0`}</M>. It is the identity from the
            last page with the average taken over samples instead of over values.
          </p>
          <p>
            <strong>Mean squared error going to zero forces consistency.</strong> Apply{" "}
            <Link href="/learn/math-foundations/markov-chebyshev" style={link}>Markov&rsquo;s inequality</Link> to the
            non-negative <M>{String.raw`(\hat\theta_n - \theta)^2`}</M>:
          </p>
          <MathBlock>{String.raw`P\big(|\hat\theta_n - \theta| > \varepsilon\big) = P\big((\hat\theta_n - \theta)^2 > \varepsilon^2\big) \le \frac{\mathbb E(\hat\theta_n - \theta)^2}{\varepsilon^2} \longrightarrow 0.`}</MathBlock>
          <p>
            For <M>{String.raw`s^2`}</M> and <M>{String.raw`\hat\sigma^2`}</M> the bias is at most{" "}
            <M>{String.raw`\sigma^2/n`}</M> and, whenever the data have a finite fourth moment, the variance shrinks
            like <M>{String.raw`1/n`}</M>, so both are consistent. The converse fails: an estimator can be consistent
            with an infinite mean squared error, so this is a sufficient condition, not a definition.
          </p>
          <p>
            <strong>Every fitted number costs one.</strong> Fit a linear regression with an intercept and <M>p</M>{" "}
            features by least squares. The fitted values are <M>{String.raw`Hy`}</M>, where{" "}
            <M>{String.raw`H = X(X^\top X)^{-1}X^\top`}</M> projects onto the <M>{String.raw`p+1`}</M> columns of{" "}
            <M>X</M>. If <M>{String.raw`y = X\beta + \varepsilon`}</M>, the residuals are{" "}
            <M>{String.raw`e = (I - H)y = (I - H)\varepsilon`}</M>, since <M>{String.raw`(I-H)X = 0`}</M>. The matrix{" "}
            <M>{String.raw`I - H`}</M> is symmetric and equal to its own square, so
          </p>
          <MathBlock>{String.raw`\mathbb E[e^\top e] = \mathbb E[\varepsilon^\top (I - H)\,\varepsilon] = \sum_{i,j} (I - H)_{ij}\, \mathbb E[\varepsilon_i \varepsilon_j] = \sigma^2 \operatorname{tr}(I - H) = \sigma^2\,(n - p - 1),`}</MathBlock>
          <p>
            using <M>{String.raw`\mathbb E[\varepsilon_i\varepsilon_j] = \sigma^2`}</M> when <M>{String.raw`i = j`}</M>{" "}
            and 0 otherwise, and the fact that the trace of a projection is the dimension it projects onto,{" "}
            <M>{String.raw`p + 1`}</M>. The sample mean is the case where <M>X</M> is a single column of ones: then{" "}
            <M>H</M> replaces every value by the average, its trace is 1, and <M>{String.raw`n - 1`}</M> falls out.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>The one assumption worth flagging is independence.</strong> The proof of Bessel&rsquo;s correction
            used <M>{String.raw`\operatorname{Var}\bar x = \sigma^2/n`}</M>, which needs independent draws. A test set
            drawn without replacement from <M>N</M> cases is very slightly negatively correlated, and then{" "}
            <M>{String.raw`\mathbb E[s^2] = N\sigma^2/(N-1)`}</M>, a difference of 0.001% when{" "}
            <M>{String.raw`N = 100{,}000`}</M>. The code on this page draws with replacement, so its draws are exactly
            independent.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            You now have the two estimates every interval is built from: <M>{String.raw`\bar x`}</M> for the centre and{" "}
            <M>s</M> for the spread, with <M>{String.raw`s^2`}</M> unbiased and <M>s</M> itself a little low. The{" "}
            <Link href="/learn/statistical-inference/the-cdf" style={link}>next page</Link> is the tool that turns them
            into probabilities: the cumulative distribution function, which every
            p-value is read from, and its inverse, which every critical value is.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Describing a sample", href: "/learn/statistical-inference/describing-a-sample" },
            { label: "Every score is a sample", href: "/learn/statistical-inference" },
            { label: "Expectation & variance", href: "/learn/math-foundations/expectation-and-variance" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "R² and adjusted R²", href: "/learn/linear-regression/r-squared-and-adjusted" },
            { label: "Why shrinkage beats OLS", href: "/learn/regularized-regression/why-shrinkage-beats-ols" },
            { label: "Impurity measures", href: "/learn/decision-trees/impurity-measures" },
            { label: "Risk and empirical risk", href: "/learn/learning-theory/risk-and-empirical-risk" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/describing-a-sample", label: "Describing a sample: centre and spread" }}
          next={{ href: "/learn/statistical-inference/the-cdf", label: "The CDF and its inverse" }}
        />
      </div>
    </article>
  );
}

const codeRepeat = `# The model's loss on every one of the world's 100,000 cases. We built the world, so its true
# variance is not a guess: it is the variance of all N losses, divided by N.
loss_world = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
sigma2 = ((loss_world - loss_world.mean()) ** 2).sum() / N
print(f"the world's true variance: {sigma2:.5f}")
print()

# 100,000 samples at each size. Apply both recipes to every sample, then average each recipe.
rng = np.random.default_rng(3)
print("average estimate over 100,000 samples, as a fraction of the truth")
print("   n   divide by n   divide by n - 1   (n - 1)/n")
for n in (2, 5, 10, 30):
    x = loss_world[rng.integers(0, N, size=(100_000, n))]          # one sample of n cases per row
    ss = ((x - x.mean(axis=1, keepdims=True)) ** 2).sum(axis=1)    # distances from each row's own mean
    by_n, by_n1 = (ss / n).mean() / sigma2, (ss / (n - 1)).mean() / sigma2
    print(f"{n:>4}   {by_n:>11.3f}   {by_n1:>15.3f}   {(n - 1) / n:>9.3f}")`;

const codeRepeatLib = `loss_world = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
sigma2 = np.var(loss_world)                     # all N losses: the population's own variance
print(f"the world's true variance: {sigma2:.5f}")
print()

rng = np.random.default_rng(3)
print("average estimate over 100,000 samples, as a fraction of the truth")
print("   n   divide by n   divide by n - 1   (n - 1)/n")
for n in (2, 5, 10, 30):
    x = loss_world[rng.integers(0, N, size=(100_000, n))]
    by_n = np.var(x, axis=1).mean() / sigma2             # numpy's default, ddof=0
    by_n1 = np.var(x, axis=1, ddof=1).mean() / sigma2    # pandas' default
    print(f"{n:>4}   {by_n:>11.3f}   {by_n1:>15.3f}   {(n - 1) / n:>9.3f}")`;

const outRepeat = `the world's true variance: 0.42301

average estimate over 100,000 samples, as a fraction of the truth
   n   divide by n   divide by n - 1   (n - 1)/n
   2         0.503             1.006       0.500
   5         0.793             0.991       0.800
  10         0.899             0.999       0.900
  30         0.970             1.004       0.967`;

const codeMse = `loss_world = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
sigma2 = np.var(loss_world)

# 100,000 samples of 5 cases, and three recipes that differ only in what they divide by.
rng = np.random.default_rng(4)
x = loss_world[rng.integers(0, N, size=(100_000, 5))]
ss = ((x - x.mean(axis=1, keepdims=True)) ** 2).sum(axis=1)
print(f"the true variance is {sigma2:.3f}")
print("divide by     bias   variance     MSE   below the truth")
for d in (4, 5, 6):
    est = ss / d
    bias = est.mean() - sigma2
    mse = ((est - sigma2) ** 2).mean()                   # bias ** 2 + est.var(), exactly
    print(f"{d:>9}  {bias:>+7.3f}  {est.var():>9.3f}  {mse:>6.3f}  {(est < sigma2).mean():>16.0%}")`;

const outMse = `the true variance is 0.423
divide by     bias   variance     MSE   below the truth
        4   -0.002      0.849   0.849               77%
        5   -0.086      0.543   0.551               81%
        6   -0.142      0.377   0.398               83%`;

const codeSd = `loss_world = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
sigma = np.std(loss_world)

# The sample sd is the square root of the n - 1 variance. Is it right on average?
rng = np.random.default_rng(5)
print("average sample sd (n - 1 inside the root), as a fraction of the true sd")
print("   n   the world's losses   normal data")
for n in (2, 5, 10, 30):
    x = loss_world[rng.integers(0, N, size=(100_000, n))]
    z = rng.standard_normal((100_000, n))        # true sd 1, so the average is already a fraction
    print(f"{n:>4}   {np.std(x, axis=1, ddof=1).mean() / sigma:>18.3f}   {np.std(z, axis=1, ddof=1).mean():>11.3f}")`;

const outSd = `average sample sd (n - 1 inside the root), as a fraction of the true sd
   n   the world's losses   normal data
   2                0.559         0.799
   5                0.723         0.941
  10                0.821         0.972
  30                0.919         0.992`;

const codeTrain = `from sklearn.tree import DecisionTreeClassifier

# Seven models, all fitted to the same 2,000 training rows. Score each on those rows, then on the world.
rows = [("logistic regression", "", model)]
for depth in (2, 3, 5, 8, 12, None):
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    rows.append((f"tree, depth {depth or 'unlimited'}", tree.get_n_leaves(), tree))

print(f"{'':<24}{'leaves':>6}{'training':>10}{'world':>8}{'gap':>8}")
for name, leaves, m in rows:
    tr, wo = m.score(X_train, y_train), m.score(X_world, y_world)
    print(f"{name:<24}{leaves:>6}{tr:>10.3f}{wo:>8.3f}{tr - wo:>+8.3f}")`;

const outTrain = `                        leaves  training   world     gap
logistic regression                0.834   0.843  -0.009
tree, depth 2                4     0.767   0.770  -0.002
tree, depth 3                8     0.825   0.805  +0.019
tree, depth 5               31     0.886   0.857  +0.030
tree, depth 8              100     0.944   0.845  +0.099
tree, depth 12             175     0.986   0.841  +0.145
tree, depth unlimited      203     1.000   0.834  +0.166`;
