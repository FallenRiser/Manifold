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
import FoldTestLab from "@/components/labs/FoldTestLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { CVCOMPARE_PROBLEMS } from "@/content/inference/cvcompare";

const r = String.raw;
export const metadata = {
  title: "Comparing across folds — Manifold",
  description:
    "Comparing two training recipes by cross-validation: the paired t on fold leads, why folds are not independent, the Nadeau–Bengio corrected t-test for repeated cross-validation, and Dietterich's 5 × 2 CV test. On a world with known truth, over 2,000 fresh datasets: with no gap, a t-test that trusts the 100 leads of ten repeated 10-fold runs raises a false alarm 44% of the time, the corrected test 1%, one 10-fold run 5–7%; and on your training rows ten repetitions turn p = 0.39 into p = 0.003 without a single new case. Four worked examples, then thirteen problems with complete solutions.",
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

export default function FoldsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Comparing across folds</>}
        intro={<>The last page compared two fitted models on one test set. Often there is no test set yet, only training
          data, and the question is which way of training to use. Cross-validation answers it by scoring both recipes on
          the same folds, and a paired t-test on the fold-by-fold leads looks like the natural way to judge the result.
          The folds are not independent, though: they share training rows, and when cross-validation is repeated they
          share test cases too. Repeat it enough and almost any lead becomes &ldquo;significant&rdquo;.</>}
      />

      <div className="lesson">
        <h2>A paired test on the folds</h2>
        <p>
          Cut the 2,000 training rows into 10 folds. For each fold, train both recipes on the other nine and score them on
          it: the model&rsquo;s recipe (logistic regression) and the challenger&rsquo;s (a depth-5 tree). Both are scored on
          the same 200 cases after training on the same 1,800, so fold <M>j</M> gives one number, the challenger&rsquo;s
          lead <M>{String.raw`d_j`}</M>. That is the pairing from the{" "}
          <Link href="/learn/statistical-inference/t-tests" style={link}>t-tests page</Link>: ten differences, one sample,
          one t.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>Three tests across folds.</strong> With <M>J</M> fold leads of mean <M>{String.raw`\bar d`}</M> and
            sample standard deviation <M>s</M>, each test from a <M>{String.raw`n_1`}</M>-row training set and a{" "}
            <M>{String.raw`n_2`}</M>-row test fold:
          </p>
          <MathBlock>{String.raw`\begin{gathered} \text{one } k\text{-fold run:}\quad t = \frac{\bar d}{s/\sqrt k} \ \text{ on } k - 1 \text{ df}; \\ \text{repeated or resampled (Nadeau–Bengio):} \\ t = \frac{\bar d}{s\sqrt{1/J + n_2/n_1}} \ \text{ on } J - 1 \text{ df}; \\ 5 \times 2 \text{ CV (Dietterich):} \\ t = \frac{p_{11}}{\sqrt{\tfrac15 \sum_i s_i^2}}, \quad s_i^2 = \tfrac12 (p_{i1} - p_{i2})^2, \ \text{ on 5 df}. \end{gathered}`}</MathBlock>
          <p>
            In 5 &times; 2 CV the data are halved five times at random; <M>{String.raw`p_{i1}`}</M> and{" "}
            <M>{String.raw`p_{i2}`}</M> are the leads from training on one half and testing on the other, then swapping.
          </p>
        </div>

        <p>
          The first is the ordinary paired t, which assumes the ten leads are independent. They are not quite: any two of
          the training sets share 1,600 of their 1,800 rows, so two fold models are close relatives. The second is for when
          cross-validation is run many times over with new shuffles, and the term <M>{String.raw`n_2/n_1`}</M> is a
          correction for how much the leads then overlap. The third trains on halves that share nothing within a halving.
        </p>

        <h2>Your training rows</h2>
        <p>
          The cell runs one 10-fold cross-validation of both recipes on the 2,000 rows the two models were trained on.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          The tree leads on six folds of ten, by 0.70 points on average, with a fold-to-fold spread of 2.4 points. The
          paired t is 0.91 and p = 0.39: no evidence that the tree&rsquo;s recipe is better. On a single run of 10-fold
          cross-validation that is the right reading. The trouble starts when the result is disappointing and there is
          plenty of computing time.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Run the same 10-fold cross-validation ten times, each time reshuffling which rows go in which fold,
            and test all 100 fold leads with the same paired t. The data are the same 2,000 rows. What p-value comes
            out?</>}
          options={["About 0.39 again", "About 0.6: more noise", "About 0.1", "About 0.003"]}
          nudge="Locked in. The cell answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · both tabs print this">{outTwo}</CodeOutput>

        <p>
          The mean lead barely moves, 0.695 points, and neither does the spread of a fold lead. But the naive standard
          error divides by <M>{String.raw`\sqrt{100}`}</M> instead of <M>{String.raw`\sqrt{10}`}</M>, and t climbs from
          0.91 to 3.02: p = 0.003. Nothing was learned about the tree. The 100 leads were computed from the same 2,000 rows
          that the 10 were, and a library t-test happily treats them as 100 independent samples. The corrected test gives
          p = 0.39, the same as one run.
        </p>

        <h2>Why folds are not independent</h2>
        <p>
          Two fold leads can be tied together in two ways. <strong>Shared training rows:</strong> within one 10-fold run,
          any two fold models were fitted to the same 1,600 rows, so if those rows happen to suit the tree, both leads lean
          its way. <strong>Shared test cases:</strong> across repetitions, every case is tested once per repetition, and
          two folds from different repetitions share on average a tenth of their cases. A case only the tree gets right
          pushes every lead it appears in the same way.
        </p>
        <p>
          The size of both was measured on 2,000 fresh 2,000-row datasets drawn from the world, each run through ten
          repetitions of 10-fold cross-validation and a 5 &times; 2 one, with three pairs of recipes. For the model&rsquo;s
          recipe against the challenger&rsquo;s, two leads from the same repetition correlate 0.04, two from different
          repetitions 0.09. Those look small. But a mean of 100 leads has 9,900 pairs of them, and their correlations add
          up: the mean of ten repetitions has 74% of the variance of the mean of one, not the 10% the naive test assumes.
          Ten times the computation removes about a quarter of the noise, because it removes only the luck of the
          shuffles. The luck of the 2,000 rows, which every repetition shares, stays.
        </p>
        <p>
          Nadeau and Bengio&rsquo;s correction models all the leads as equally correlated, with correlation{" "}
          <M>{String.raw`\rho`}</M>. Then <M>{String.raw`s^2`}</M> underestimates the variance of one lead by the factor{" "}
          <M>{String.raw`1 - \rho`}</M>, and the variance of the mean is <M>{String.raw`s^2(1/J + \rho/(1 - \rho))`}</M>{" "}
          on average (the proof is at the end). They had no way to know <M>{String.raw`\rho`}</M> in general, so they set it
          to the test fraction, <M>{String.raw`n_2/n`}</M>, which makes{" "}
          <M>{String.raw`\rho/(1 - \rho) = n_2/n_1`}</M>: a ninth for 10-fold. On the world the real value of that term is
          0.097 for this pair and 0.13 for the second pair below, close to the guessed 0.111. The guess is rough, but it
          is the right size. And the corrected standard error can never fall below <M>{String.raw`s/3`}</M>, however
          many repetitions are run.
        </p>

        <h2>Halves instead of folds: 5 &times; 2 CV</h2>
        <p>
          Dietterich&rsquo;s 1998 answer avoids overlapping training sets within a halving: train on one half, test on the
          other, swap, and repeat with five random halvings. Each halving gives a variance from its two leads, and the t
          divides the first lead by their average. The cell runs it on your rows.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeThree} />
        <CodeOutput>{outThree}</CodeOutput>

        <p>
          Not significant, p = 0.61. But look at the last line: the mean lead is now &minus;0.91 points. The models in 5
          &times; 2 CV train on 1,000 rows, and at that size the tree is the weaker recipe. Over the world&rsquo;s 2,000
          datasets the tree trails logistic regression by 0.81 points on average when both train on 1,000 rows and leads by
          0.07 when both train on 1,800. A 5 &times; 2 test is a fair test of a different question: which recipe wins on
          half the data. When the answer depends on the amount of data, as it usually does when a flexible model meets a
          simpler one, that is not the question you asked.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start in the no-gap world, built from the two recipes&rsquo; real verdicts by swapping them case by
            case on a coin flip, so the two are mirror images with no gap at all. Draw 1,000 datasets. In the left panel
            each band holds the latest 20 intervals for one test; mint green ones exclude zero, which here are false alarms.
            The naive band is a column of short mint green dashes. Then switch to the model&rsquo;s recipe against the
            challenger&rsquo;s, where the true gap at 1,800 rows is only +0.07 points, and to the depth-4 tree, a point
            behind: watch which tests find it, and the 5 &times; 2 band&rsquo;s truth line sitting further left.</>}
          insight={<>Over 2,000 datasets with no gap, the naive repeated test rejects 43.7% of the time, one 10-fold run
            4.6%, 5 &times; 2 3.1% and the corrected test 0.95%. For the real pair, a gap so small that a test should
            reject about 5%, one 10-fold run rejects 7.3%, the naive test 53%, the corrected test 4.0%, and 5 &times; 2
            5.5%, nearly all with the tree behind, the answer at 1,000 rows. Against the depth-4 tree, 1.03 points behind,
            one 10-fold run finds the gap 28.6% of the time, the corrected test 27.6%, 5 &times; 2 14.5%.</>}
        >
          <FoldTestLab />
        </LabFrame>

        <p>
          The coin-flip world keeps the cases&rsquo; shared difficulty but cuts the link between overlapping training
          sets: a swapped verdict depends on a coin, not on what the fold model learned. So it shows the cost of reusing
          test cases, and the plain 10-fold t is fine there (4.6%). The real pair has both kinds of sharing, and there the
          10-fold t rejects 7.3% of the time for a gap of 0.07 points. Its leads correlate 0.04 within a run, enough to
          make its real variance 1.37 times what <M>{String.raw`s^2/10`}</M> says (problem 11 works out what that does to
          the false alarms). The corrected test is cautious, 1% to 4%, and costs almost nothing in power against one
          10-fold run: 27.6% against 28.6% for the one-point gap. Repeating cross-validation and correcting for it buys a
          steadier estimate of the lead, not a sharper test.
        </p>

        <h2>Which question did the folds answer?</h2>
        <p>
          The last page found the challenger 1.36 points ahead on the world, and McNemar&rsquo;s test on your 500 test cases
          agreed that it is better. Cross-validation on the same training rows sees no real lead. Both are right, because
          they answer different questions. The test set judges two fitted models. Cross-validation judges two recipes: how
          a model trained this way on data like this would do. The cell fits both recipes on twenty fresh 2,000-row
          datasets from the world.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeFour} />
        <CodeOutput>{outFour}</CodeOutput>

        <p>
          Dataset by dataset, the tree&rsquo;s true lead swings from &minus;1.8 to +1.0 points around an average near zero.
          Over all 2,000 datasets the fitted tree leads by 0.22 points on average, with a spread of 0.67. Your training rows
          gave it +1.36, near the top of that range. The challenger you have really is the better model, and if it is the
          one you will deploy, that is the result that matters. But the reason it is better is mostly which 2,000 rows it
          was trained on, and retraining on new data would most likely shrink the lead.
        </p>

        <Callout color={MINT} title="Dietterich, Nadeau and Bengio, Bouckaert and Frank">
          <p style={{ marginBottom: 0 }}>
            Thomas Dietterich&rsquo;s 1998 paper simulated the tests machine-learning papers were using to claim one
            algorithm beats another. The paired t on repeated random train/test splits was the worst: it raised false alarms
            far more often than 5%. He recommended McNemar&rsquo;s test for a single test set and proposed the 5 &times; 2 CV
            test, and Ethem Alpaydin soon gave a version that uses all ten leads (problem 6). In 2003 Claude Nadeau and Yoshua
            Bengio derived the corrected resampled t-test from the correlation between overlapping splits, and the next
            year Bengio and Yves Grandvalet proved that no estimator of the variance of k-fold cross-validation can be
            unbiased in general. Remco Bouckaert and Eibe Frank then applied the correction to repeated 10-fold runs and
            recommended ten repetitions with it, which is the test in the middle of the statement.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.7071, 2.828, 0.0474, 1.136"
          title="Paired on the folds, or two samples of fold scores?"
          technique="a fold-by-fold difference is one sample: the fold's own difficulty cancels"
          given={<>Two recipes go through the same 5-fold cross-validation. Their fold accuracies are 0.80, 0.84, 0.78,
            0.86, 0.82 and 0.82, 0.85, 0.81, 0.86, 0.86. Find the paired t and its p-value, then Welch&rsquo;s t treating the
            two sets of scores as separate samples.</>}
          read={<>Fold <M>j</M> of one recipe and fold <M>j</M> of the other share their test cases: a paired
            comparison.</>}
          plan={<>Leads 2, 1, 3, 0, 4 points; <M>{String.raw`t = \bar d/(s/\sqrt5)`}</M> on 4 df. Welch divides the gap of the
            means by <M>{String.raw`\sqrt{s_A^2/5 + s_B^2/5}`}</M>.</>}
          parts={[
            {
              title: <>Paired</>,
              steps: [
                { do: <>Subtract fold by fold, in points.</>, math: r`2, \; 1, \; 3, \; 0, \; 4` },
                { do: <>Find their mean.</>, math: r`\bar d = \frac{2 + 1 + 3 + 0 + 4}{5} = 2` },
                { do: <>Their distances from it are 0, −1, 1, −2 and 2. Square, add, and divide by 4.</>, math: r`s = \sqrt{\frac{0 + 1 + 1 + 4 + 4}{4}} = \sqrt{2.5} = 1.581` },
                { do: <>Divide by the root of 5 for the standard error of the mean.</>, math: r`\text{SE} = \frac{1.581}{\sqrt5} = 0.7071` },
                { do: <>The t is the mean over its standard error.</>, math: r`t = \frac{2}{0.7071} = 2.828` },
              ],
              so: <>The cut-off with 4 degrees of freedom is 2.776. So it’s just rejected, with p = 0.047.</>,
            },
            {
              title: <>As two separate samples</>,
              steps: [
                { do: <>Now each recipe has its own spread. In points, the scores of the first are 80, 84, 78, 86 and 82, with the mean 82.</>, math: r`s_A^2 = \frac{4 + 4 + 16 + 16 + 0}{4} = 10` },
                { do: <>The second has 82, 85, 81, 86 and 86, with the mean 84.</>, math: r`s_B^2 = \frac{4 + 1 + 9 + 4 + 4}{4} = 5.5` },
                { do: <>Welch’s standard error adds both.</>, math: r`\sqrt{\frac{10}{5} + \frac{5.5}{5}} = \sqrt{3.1} = 1.761` },
                { do: <>Divide the same gap by it.</>, math: r`t = \frac{2}{1.761} = 1.136` },
              ],
              so: <>1.136. The ups and downs from fold to fold hide the gap.</>,
            },
          ]}
          answer={<>Paired: SE 0.71 points, t = 2.828, p = 0.047. Welch: t = 1.136.</>}
          check={<>The two recipes&rsquo; fold scores move together (both lowest on fold 3, highest on fold 4); the paired
            t is large exactly because that common movement is removed.</>}
          trap={<>Comparing the two mean cross-validation scores with their separate standard deviations, as a table of
            results with &ldquo;&plusmn;&rdquo; invites. The folds are shared, and the overlap of the two &plusmn; ranges says
            nothing about the lead.</>}
        />

        <Worked
          n={2}
          verify="0.2299, 3.023, 0.8001, 0.8687"
          title="Ten repetitions, naive and corrected"
          technique="count how often the same rows were used: the n₂/n₁ term"
          given={<>On your training rows, ten repetitions of 10-fold cross-validation give 100 leads with mean 0.695 points
            and standard deviation 2.299 points. Find the naive standard error and t, then the corrected ones.</>}
          read={<>The 100 leads come from the same 2,000 rows. The naive test treats them as 100 independent draws.</>}
          plan={<><M>{String.raw`s/\sqrt{100}`}</M> against <M>{String.raw`s\sqrt{1/100 + 200/1800}`}</M>.</>}
          parts={[
            {
              title: <>The naive way</>,
              steps: [
                { do: <>It treats the 100 leads as independent. So divide by the root of 100.</>, math: r`\text{SE} = \frac{2.299}{\sqrt{100}} = 0.2299` },
                { do: <>Divide the mean by it.</>, math: r`t = \frac{0.695}{0.2299} = 3.023` },
              ],
              so: <>That looks convincing: p = 0.003.</>,
            },
            {
              title: <>The corrected way</>,
              steps: [
                { do: <>The leads share their training rows. The correction adds the size of a test part over that of a training part.</>, math: r`\frac{1}{100} + \frac{200}{1800} = 0.01 + 0.1111 = 0.1211` },
                { do: <>Take the root, and multiply by <M>{r`s`}</M>.</>, math: r`\text{SE} = 2.299 \cdot \sqrt{0.1211} = 2.299 \cdot 0.3480 = 0.8001`, why: <>Nearly all of it comes from the second part. More repetitions only make the first part smaller.</> },
                { do: <>Divide the mean by it.</>, math: r`t = \frac{0.695}{0.8001} = 0.8687` },
              ],
              so: <>p = 0.39. Nothing is shown.</>,
            },
          ]}
          answer={<>Naive: SE 0.230, t = 3.02. Corrected: SE 0.800, t = 0.87.</>}
          check={<>One 10-fold run on the same rows gave SE 0.77 and t = 0.91; the corrected test lands next to it, as it
            should if repeating mostly re-measures the same thing.</>}
          trap={<>Running more repetitions until the lead is significant. With the naive test that always works eventually,
            since its standard error shrinks like <M>{String.raw`1/\sqrt J`}</M> while the lead stays put.</>}
        />

        <Worked
          n={3}
          verify="5.685, 2.384, -0.545, 0.609"
          title="5 × 2 CV by hand"
          technique="two numbers have one degree of freedom: s² = ½(p₁ − p₂)²"
          given={<>On your training rows, 5 &times; 2 CV gives these leads in points, one pair per halving: (&minus;1.3,
            0.7), (&minus;1.2, &minus;3.3), (1.6, &minus;4.6), (&minus;1.8, 1.2), (&minus;0.7, 0.3). Find the five variances,
            their mean, Dietterich&rsquo;s t and its p-value.</>}
          read={<>Each halving&rsquo;s two leads share no training rows, so their difference measures noise.</>}
          plan={<><M>{String.raw`s_i^2 = \tfrac12 (p_{i1} - p_{i2})^2`}</M>, average, then{" "}
            <M>{String.raw`t = p_{11}/\sqrt{\bar{s^2}}`}</M> on 5 df.</>}
          parts={[
            {
              title: <>The five variances</>,
              steps: [
                { do: <>Each halving gives two leads. The variance of two numbers is half of their squared difference. For the first pair:</>, math: r`s_1^2 = \tfrac12(-1.3 - 0.7)^2 = \tfrac12 \cdot 4 = 2.00` },
                { do: <>Do the same for the others.</>, math: r`\begin{aligned}s_2^2 &= \tfrac12(-1.2 + 3.3)^2 = 2.205\\ s_3^2 &= \tfrac12(1.6 + 4.6)^2 = 19.22\\ s_4^2 &= \tfrac12(-1.8 - 1.2)^2 = 4.50\\ s_5^2 &= \tfrac12(-0.7 - 0.3)^2 = 0.50\end{aligned}` },
                { do: <>Take the mean of the five.</>, math: r`\frac{2 + 2.205 + 19.22 + 4.5 + 0.5}{5} = \frac{28.425}{5} = 5.685` },
              ],
              so: <>5.685</>,
            },
            {
              title: <>The t</>,
              steps: [
                { do: <>Dietterich’s t takes the very first lead, and divides it by the root of that mean.</>, math: r`t = \frac{-1.3}{\sqrt{5.685}} = \frac{-1.3}{2.384} = -0.545` },
                { do: <>With 5 degrees of freedom, the cut-off is 2.571.</> },
              ],
              so: <>Far from it: p = 0.61</>,
            },
          ]}
          answer={<>Mean variance 5.685, t = &minus;0.545, p = 0.61.</>}
          check={<>The cell prints the same table and t; its last line, the mean of all ten leads, is &minus;0.91 points.</>}
          trap={<>Reading 5 &times; 2 CV as a cheaper version of the same comparison. Its models train on 1,000 rows, and
            the tree that wins at 1,800 loses at 1,000.</>}
        />

        <Worked
          n={4}
          verify="6.4, 0.9455, 2.602, 0.446"
          title="How often does the naive test raise a false alarm?"
          technique="the variance of a mean of correlated values: count the pairs"
          given={<>In the no-gap world two leads from the same repetition are uncorrelated and two from different
            repetitions correlate 0.06. Each lead has variance <M>{String.raw`\sigma^2`}</M>. Find the variance of the mean of
            all 100 in units of <M>{String.raw`\sigma^2/100`}</M>, the average of <M>{String.raw`s^2`}</M> in units of{" "}
            <M>{String.raw`\sigma^2`}</M>, how many times larger than the naive standard error the real one is, and the
            naive test&rsquo;s real false-alarm rate on the normal curve.</>}
          read={<>The naive test divides by <M>{String.raw`\sqrt{s^2/100}`}</M>. Both the numerator&rsquo;s spread and{" "}
            <M>{String.raw`s^2`}</M> are bent by the correlations.</>}
          plan={<><M>{String.raw`\text{Var}(\bar d) = \frac{1}{J^2}\big(J\sigma^2 + \sum_{i \ne j}\text{Cov}\big)`}</M> and{" "}
            <M>{String.raw`E[s^2] = \sigma^2(1 - \bar\rho)`}</M> with <M>{String.raw`\bar\rho`}</M> the average correlation of
            a pair.</>}
          parts={[
            {
              title: <>The variance of the mean</>,
              steps: [
                { do: <>A mean of 100 values has the variance: add up all variances and all covariances, and divide by <M>{r`100^2`}</M>.</> },
                { do: <>There are 100 variances of <M>{r`\sigma^2`}</M> each. There are <M>{r`100 \cdot 99 = 9900`}</M> ordered pairs. In 900 of them both leads come from the same repetition, and these don’t count. The other 9,000 have the covariance <M>{r`0.06\,\sigma^2`}</M>.</>, math: r`\frac{100\,\sigma^2 + 9000 \cdot 0.06\,\sigma^2}{100^2} = \frac{640\,\sigma^2}{10\,000} = 6.4 \cdot \frac{\sigma^2}{100}` },
              ],
              so: <>6.4 times the naive one</>,
            },
            {
              title: <>The average of <M>{r`s^2`}</M></>,
              steps: [
                { do: <>Leads that move together look less spread out than they are. Find the average correlation of a pair.</>, math: r`\bar\rho = \frac{9000 \cdot 0.06}{9900} = 0.0545` },
                { do: <><M>{r`s^2`}</M> is too small by that share.</>, math: r`1 - 0.0545 = 0.9455` },
              ],
              so: <><M>{r`0.9455\,\sigma^2`}</M></>,
            },
            {
              title: <>How much larger the real standard error is</>,
              steps: [
                { do: <>Divide the real variance by the one that the naive test uses, and take the root.</>, math: r`\sqrt{\frac{6.4}{0.9455}} = 2.602` },
              ],
              so: <>2.602 times</>,
            },
            {
              title: <>The real false-alarm rate</>,
              steps: [
                { do: <>The naive test rejects beyond 1.984. But its t is 2.602 times too large. So an honest one only has to be beyond</>, math: r`\frac{1.984}{2.602} = 0.7626` },
                { do: <>How often is a normal variable farther out than that, on either side?</>, math: r`2\,\Phi(-0.7626) = 0.446` },
              ],
              so: <>About 45% of the time, and not 5%</>,
            },
          ]}
          answer={<>Variance 6.4 times the naive one, <M>{String.raw`E[s^2] = 0.9455\sigma^2`}</M>, a real standard error
            2.60 times the naive one, and false alarms about 45% of the time.</>}
          check={<>Over 2,000 no-gap datasets the naive test rejected 43.7% of the time. For the real pair, whose
            correlations are 0.04 and 0.09, the same arithmetic gives 54% against 53.4% measured.</>}
          trap={<>Calling correlations of 0.06 negligible. Each lead is tied to 90 others by it, and the ties add.</>}
        />

        <Practice
          problems={CVCOMPARE_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. A lead is the second recipe&rsquo;s accuracy minus the first&rsquo;s on one
            test fold, in points. Tests are two-sided at 0.05, with the t points <M>{String.raw`t_4 = 2.776`}</M>,{" "}
            <M>{String.raw`t_5 = 2.571`}</M>, <M>{String.raw`t_9 = 2.262`}</M>, <M>{String.raw`t_{14} = 2.145`}</M>,{" "}
            <M>{String.raw`t_{99} = 1.984`}</M>, and the 95% point of F on (10, 5) degrees of freedom 4.735. The third band
            has progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Correlation hides from the sample variance.</strong> A shift shared by every lead moves the mean but not
            the spread around it, so <M>{String.raw`s^2`}</M> underestimates by <M>{String.raw`1 - \rho`}</M> and the mean
            varies by <M>{String.raw`\rho`}</M> more than <M>{String.raw`1/J`}</M> allows.
          </li>
          <li>
            <strong>Small correlations, many pairs.</strong> The inflation is{" "}
            <M>{String.raw`1 + (k - 1)\rho/(1 - \rho)`}</M>: each value is tied to all the others, so even 0.05 matters at
            ten folds.
          </li>
          <li>
            <strong>Minimise a sum of a rising and a falling term.</strong> More folds shrink the correction but leave fewer
            repetitions; the arithmetic-geometric mean inequality finds the balance in one line.
          </li>
          <li>
            <strong>A fitted model is one draw from its recipe.</strong> Its result on the world varies from dataset to
            dataset, and where it lands in that spread is a separate question from whether the recipe is better.
          </li>
        </ul>

        <Proof title="why the leads look less spread out than they are, and where the corrected t comes from">
          <p>
            <strong>Equal correlations.</strong> Let the leads <M>{String.raw`d_1, \dots, d_J`}</M> have mean{" "}
            <M>{String.raw`\mu`}</M>, variance <M>{String.raw`\sigma^2`}</M> and correlation <M>{String.raw`\rho`}</M> for
            every pair. The variance of their mean counts <M>J</M> variances and <M>{String.raw`J(J - 1)`}</M> covariances:
          </p>
          <MathBlock>{String.raw`\text{Var}(\bar d) = \frac{1}{J^2}\Big(J\sigma^2 + J(J - 1)\rho\sigma^2\Big) = \sigma^2\Big(\rho + \frac{1 - \rho}{J}\Big).`}</MathBlock>
          <p>
            As <M>J</M> grows this falls to <M>{String.raw`\rho\sigma^2`}</M>, not to zero: the part every lead shares
            never averages out.
          </p>
          <p>
            <strong>The sample variance.</strong> Since <M>{String.raw`\sum(d_j - \bar d)^2 = \sum (d_j - \mu)^2 - J(\bar d - \mu)^2`}</M>,
          </p>
          <MathBlock>{String.raw`\begin{gathered} E\Big[\sum (d_j - \bar d)^2\Big] = J\sigma^2 - J\sigma^2\Big(\rho + \frac{1 - \rho}{J}\Big) = (J - 1)(1 - \rho)\sigma^2, \\ E[s^2] = (1 - \rho)\sigma^2. \end{gathered}`}</MathBlock>
          <p>
            <strong>The corrected standard error.</strong> Dividing,
          </p>
          <MathBlock>{String.raw`\frac{\text{Var}(\bar d)}{E[s^2]} = \frac{\rho + (1 - \rho)/J}{1 - \rho} = \frac1J + \frac{\rho}{1 - \rho},`}</MathBlock>
          <p>
            so <M>{String.raw`s^2(1/J + \rho/(1 - \rho))`}</M> estimates the variance of the mean without bias on average.
            Nadeau and Bengio took <M>{String.raw`\rho = n_2/(n_1 + n_2)`}</M>, the share of the data in a test fold, which
            gives <M>{String.raw`\rho/(1 - \rho) = n_2/n_1`}</M> and the statement&rsquo;s test. The statistic is then
            referred to a t on <M>{String.raw`J - 1`}</M> degrees of freedom, which is a heuristic: the leads are neither
            normal nor equally correlated, and the lab measures how well it does.
          </p>
          <p>
            <strong>The 5 &times; 2 statistic.</strong> Within halving <M>i</M>, the two leads are scored on opposite halves
            by models trained on opposite halves. Dietterich treated <M>{String.raw`p_{i1}`}</M> and{" "}
            <M>{String.raw`p_{i2}`}</M> as independent normals with a common variance <M>{String.raw`\sigma^2`}</M>, so that{" "}
            <M>{String.raw`s_i^2/\sigma^2`}</M> is a chi-squared on 1 degree of freedom and the five together a chi-squared
            on 5. If <M>{String.raw`p_{11}`}</M> is a normal with mean 0 independent of them,
          </p>
          <MathBlock>{String.raw`t = \frac{p_{11}/\sigma}{\sqrt{\tfrac15 \sum_i s_i^2/\sigma^2}} \sim t_5.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            None of these assumptions is exact (<M>{String.raw`p_{11}`}</M> is one of the values in{" "}
            <M>{String.raw`s_1^2`}</M>, for a start), which is why Dietterich checked the test by simulation, as this page
            did: 3.1% false alarms with no gap.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every test so far has leaned on a formula for a standard error: binomial, t, chi-squared, or the correction on
            this page. Some scores have no such formula. F1 and the area under the ROC curve are not averages of
            independent cases. The next page builds their intervals and tests by resampling: the bootstrap and the
            permutation test.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Two models, one test set", href: "/learn/statistical-inference/two-models-one-test-set" },
            { label: "t-tests", href: "/learn/statistical-inference/t-tests" },
            { label: "Intervals when σ is unknown", href: "/learn/statistical-inference/t-intervals" },
            { label: "Power and sample size", href: "/learn/statistical-inference/power-and-sample-size" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/two-models-one-test-set", label: "Two models, one test set" }}
          next={{ href: "/learn/statistical-inference/when-there-is-no-formula", label: "When there is no formula" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from scipy.stats import t

# your 2,000 training rows, cut into 10 folds the way KFold(10, shuffle=True, random_state=0) cuts them
order = np.random.RandomState(0).permutation(len(y_train))
fold = np.empty(len(y_train), dtype=int)
fold[order] = np.arange(len(y_train)) // 200
d = []
for j in range(10):
    te = fold == j                     # both recipes train on the same nine folds, are scored on fold j
    a = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[~te], y_train[~te])
    b = DecisionTreeClassifier(max_depth=5, random_state=0).fit(X_train[~te], y_train[~te])
    d.append(np.mean(b.predict(X_train[te]) == y_train[te]) - np.mean(a.predict(X_train[te]) == y_train[te]))
d = np.array(d)                        # the challenger's lead on each fold
k, m, s = d.size, d.mean(), d.std(ddof=1)
se = s / np.sqrt(k)
T = m / se
print("lead on each fold (points):", " ".join(f"{100 * v:+.1f}" for v in d))
print(f"mean lead {100 * m:+.2f} points, s {100 * s:.2f}, standard error s/sqrt(10) = {100 * se:.2f}")
print(f"paired t = {T:.3f} on {k - 1} degrees of freedom, two-sided p = {2 * t.sf(abs(T), k - 1):.4f}")
c = t.ppf(0.975, k - 1)
print(f"95% interval for the lead: {100 * (m - c * se):+.2f} to {100 * (m + c * se):+.2f} points")`;

const codeOneLib = `from scipy.stats import ttest_rel
from sklearn.model_selection import KFold, cross_val_score

cv = KFold(10, shuffle=True, random_state=0)
a = cross_val_score(LogisticRegression(solver="newton-cholesky", tol=1e-12), X_train, y_train, cv=cv)
b = cross_val_score(DecisionTreeClassifier(max_depth=5, random_state=0), X_train, y_train, cv=cv)
res = ttest_rel(b, a)                  # paired: fold j of one against fold j of the other
ci = res.confidence_interval(0.95)
d = b - a
print("lead on each fold (points):", " ".join(f"{100 * v:+.1f}" for v in d))
print(f"mean lead {100 * d.mean():+.2f} points, s {100 * d.std(ddof=1):.2f}, "
      f"standard error s/sqrt(10) = {100 * d.std(ddof=1) / np.sqrt(10):.2f}")
print(f"paired t = {res.statistic:.3f} on {res.df} degrees of freedom, two-sided p = {res.pvalue:.4f}")
print(f"95% interval for the lead: {100 * ci.low:+.2f} to {100 * ci.high:+.2f} points")`;

const outOne = `lead on each fold (points): -1.5 +2.0 +2.0 +0.5 +1.0 +4.0 -2.0 +4.5 -2.0 -1.5
mean lead +0.70 points, s 2.43, standard error s/sqrt(10) = 0.77
paired t = 0.911 on 9 degrees of freedom, two-sided p = 0.3859
95% interval for the lead: -1.04 to +2.44 points`;

const codeTwo = `from scipy.stats import t

# ten repetitions of 10-fold CV, each reshuffled the way RepeatedKFold(10, 10, random_state=0) does it
rs = np.random.RandomState(0)
d = []
for rep in range(10):
    order = rs.permutation(len(y_train))
    fold = np.empty(len(y_train), dtype=int)
    fold[order] = np.arange(len(y_train)) // 200
    for j in range(10):
        te = fold == j
        a = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[~te], y_train[~te])
        b = DecisionTreeClassifier(max_depth=5, random_state=0).fit(X_train[~te], y_train[~te])
        d.append(np.mean(b.predict(X_train[te]) == y_train[te]) - np.mean(a.predict(X_train[te]) == y_train[te]))
d = np.array(d)
J, m, s = d.size, d.mean(), d.std(ddof=1)
print(f"{J} fold leads, mean {100 * m:+.3f} points, s {100 * s:.3f}")
se_naive = s * np.sqrt(1 / J)                 # as if the 100 leads were independent
se_corr = s * np.sqrt(1 / J + 200 / 1800)     # Nadeau and Bengio: add n_test / n_train
for name, se in (("naive    ", se_naive), ("corrected", se_corr)):
    T = m / se
    print(f"{name} standard error {100 * se:.2f}, t = {T:.3f}, p = {2 * t.sf(abs(T), J - 1):.4f}")
print(f"the plain 10-fold test (first repetition only): p = "
      f"{2 * t.sf(abs(d[:10].mean() / (d[:10].std(ddof=1) / np.sqrt(10))), 9):.4f}")`;

const codeTwoLib = `from scipy.stats import t, ttest_1samp
from sklearn.model_selection import RepeatedKFold, cross_val_score

cv = RepeatedKFold(n_splits=10, n_repeats=10, random_state=0)
a = cross_val_score(LogisticRegression(solver="newton-cholesky", tol=1e-12), X_train, y_train, cv=cv)
b = cross_val_score(DecisionTreeClassifier(max_depth=5, random_state=0), X_train, y_train, cv=cv)
d = b - a
J, m, s = d.size, d.mean(), d.std(ddof=1)
print(f"{J} fold leads, mean {100 * m:+.3f} points, s {100 * s:.3f}")
naive = ttest_1samp(d, 0)                     # the library has no correction: it trusts all 100
print(f"naive     standard error {100 * s / np.sqrt(J):.2f}, t = {naive.statistic:.3f}, p = {naive.pvalue:.4f}")
se = s * np.sqrt(1 / J + 200 / 1800)
print(f"corrected standard error {100 * se:.2f}, t = {m / se:.3f}, p = {2 * t.sf(abs(m / se), J - 1):.4f}")
first = ttest_1samp(d[:10], 0)
print(f"the plain 10-fold test (first repetition only): p = {first.pvalue:.4f}")`;

const outTwo = `100 fold leads, mean +0.695 points, s 2.299
naive     standard error 0.23, t = 3.022, p = 0.0032
corrected standard error 0.80, t = 0.869, p = 0.3872
the plain 10-fold test (first repetition only): p = 0.3859`;

const codeThree = `from scipy.stats import t

# 5 x 2 cross-validation: five random halvings; train on one half, score on the other, then swap
rs = np.random.RandomState(0)
p = np.zeros((5, 2))
for i in range(5):
    half = rs.permutation(len(y_train)) < 1000
    for j, te in enumerate((half, ~half)):
        a = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_train[~te], y_train[~te])
        b = DecisionTreeClassifier(max_depth=5, random_state=0).fit(X_train[~te], y_train[~te])
        p[i, j] = np.mean(b.predict(X_train[te]) == y_train[te]) - np.mean(a.predict(X_train[te]) == y_train[te])
s2 = ((p - p.mean(axis=1, keepdims=True)) ** 2).sum(axis=1)   # one variance per halving, 1 df each
T = p[0, 0] / np.sqrt(s2.mean())
print("leads (points), one row per halving:")
for i in range(5):
    print(f"  {100 * p[i, 0]:+5.1f}  {100 * p[i, 1]:+5.1f}    s^2 = {1e4 * s2[i]:.2f}")
print(f"t = p11 / sqrt(mean s^2) = {100 * p[0, 0]:+.1f} / {100 * np.sqrt(s2.mean()):.2f} = {T:.3f}")
print(f"5 degrees of freedom, two-sided p = {2 * t.sf(abs(T), 5):.4f}")
print(f"mean of all ten leads {100 * p.mean():+.2f} points (models trained on 1,000 rows)")`;

const outThree = `leads (points), one row per halving:
   -1.3   +0.7    s^2 = 2.00
   -1.2   -3.3    s^2 = 2.21
   +1.6   -4.6    s^2 = 19.22
   -1.8   +1.2    s^2 = 4.50
   -0.7   +0.3    s^2 = 0.50
t = p11 / sqrt(mean s^2) = -1.3 / 2.38 = -0.545
5 degrees of freedom, two-sided p = 0.6090
mean of all ten leads -0.91 points (models trained on 1,000 rows)`;

const codeFour = `# What do the folds estimate? Draw 20 fresh 2,000-row datasets from the world, fit both recipes
# on each, and score them on the 98,000 world cases they never saw.
rng = np.random.default_rng(17)
gaps = []
for _ in range(20):
    idx = rng.choice(N, 2000, replace=False)
    rest = np.ones(N, bool)
    rest[idx] = False
    a = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(X_world[idx], y_world[idx])
    b = DecisionTreeClassifier(max_depth=5, random_state=0).fit(X_world[idx], y_world[idx])
    gaps.append(np.mean(b.predict(X_world[rest]) == y_world[rest]) - np.mean(a.predict(X_world[rest]) == y_world[rest]))
gaps = np.array(gaps)
print("the tree's true lead, dataset by dataset (points):")
print(" ".join(f"{round(100 * g, 1) + 0:+.1f}" for g in gaps))
print(f"mean {100 * gaps.mean():+.2f}, sd {100 * gaps.std(ddof=1):.2f}; the tree ahead on {np.sum(gaps > 0)} of 20")
print(f"on YOUR training rows: {100 * (right_c.mean() - right.mean()):+.2f}")`;

const outFour = `the tree's true lead, dataset by dataset (points):
+0.1 +0.4 +0.6 -0.6 -0.3 -0.4 +0.6 +0.5 -0.1 +1.0 -0.2 +0.0 -1.8 -1.0 +0.7 +0.7 +0.2 -0.1 -0.5 -0.6
mean -0.04, sd 0.68; the tree ahead on 9 of 20
on YOUR training rows: +1.36`;
