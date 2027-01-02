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
import CentreSpreadLab from "@/components/labs/CentreSpreadLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { CENTRE_PROBLEMS } from "@/content/inference/centre";

const r = String.raw;
export const metadata = {
  title: "Describing a sample: centre and spread — Manifold",
  description:
    "Mean, median and mode; variance, standard deviation, quartiles and the IQR — computed on a model's 500 per-case losses, where the mean is twice the median and five cases carry a tenth of the total. Each centre is the best constant under a different loss, and one extreme value can move the mean and standard deviation anywhere. Four worked examples, then thirteen problems with complete solutions.",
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

export default function DescribingASamplePage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Describing a sample: centre and spread</>}
        intro={<>An accuracy squeezes a test set into one number because each case is simply right or wrong. Most
          things you measure about a model are not that tidy. A loss, an error in dollars or a response time is a
          different number on every case, and 500 cases give you 500 numbers to summarise: where they sit, and how
          widely they spread. There are several ways to do each, and on real data they disagree, sometimes by a
          factor of two.</>}
      />

      <div className="lesson">
        <h2>Five hundred numbers that need a summary</h2>
        <p>
          Go back to the world from the <Link href="/learn/statistical-inference" style={link}>last page</Link> and
          your 500-case test set. This time, instead of asking whether the model got each case right, ask how much
          each case cost it. The usual cost for a classifier that outputs probabilities is the{" "}
          <strong>log-loss</strong>: minus the log of the probability it gave to the class that turned out to be
          true. A confident right answer costs almost nothing, a hesitant one costs a little, and a confident wrong
          answer costs a lot. It is the number logistic regression is trained to make small, and its mean is what{" "}
          <code>sklearn.metrics.log_loss</code> reports.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeSummary} withLibrary={codeSummaryLib} />
        <CodeOutput label="output · both tabs print this">{outSummary}</CodeOutput>

        <p>
          The <strong>mean is twice the median</strong>. Half the cases cost the model less than 0.22, yet the
          average cost is 0.43. The 88 cases it gets wrong cost seven times as much, on average, as the 412 it gets
          right, and
          the five largest losses, one case in a hundred, carry almost a tenth of the total. Neither number is wrong.
          They answer different questions, and choosing between them is the first decision in describing any
          sample.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            For values <M>{String.raw`x_1, \dots, x_n`}</M>, sorted as <M>{String.raw`x_{(1)} \le \dots \le x_{(n)}`}</M>:
          </p>
          <p>
            <strong>Centre.</strong> The <strong>mean</strong> <M>{String.raw`\bar x = \frac1n \sum x_i`}</M>. The{" "}
            <strong>median</strong>, the middle value, or the average of the two middle values when <M>n</M> is even.
            The <strong>mode</strong>, the most frequent value.
          </p>
          <p>
            <strong>Spread.</strong> The <strong>variance</strong> <M>{String.raw`s^2 = \frac1n \sum (x_i - \bar x)^2`}</M>,
            the mean squared distance from the mean, and the <strong>standard deviation</strong>{" "}
            <M>{String.raw`s = \sqrt{s^2}`}</M>, in the data&rsquo;s own units. The <strong>quartiles</strong>{" "}
            <M>{String.raw`Q_1`}</M> and <M>{String.raw`Q_3`}</M>, which cut off the lowest and highest quarters, and the{" "}
            <strong>interquartile range</strong> <M>{String.raw`\mathrm{IQR} = Q_3 - Q_1`}</M>, the width of the middle
            half.
          </p>
          <p>
            <strong>Quantiles</strong>, on this site: the <M>q</M> quantile sits at position{" "}
            <M>{String.raw`q(n-1)`}</M> in the sorted list, counting from 0, interpolating between neighbours. It is
            numpy&rsquo;s default and Excel&rsquo;s <code>QUARTILE.INC</code>; other conventions exist, and on small
            samples they give slightly different quartiles.
          </p>
        </div>

        <h2>Three answers to &ldquo;where is the middle?&rdquo;</h2>
        <p>
          The <strong>mean</strong> is the balance point: put a weight at each value on a ruler and the mean is where
          it balances. That makes it sensitive to distance, so a single value far out on one side tips it. The{" "}
          <strong>median</strong> only counts: half the values lie below it and half above, and how far above does
          not matter. The <strong>mode</strong> is the most common value, which is natural for labels and counts and
          awkward for measurements like a loss, where no two values are exactly equal and the &ldquo;most
          common&rdquo; value depends on how you round.
        </p>
        <p>
          There is a sharper way to tell them apart, and it is the one that matters in machine learning.{" "}
          <strong>Each is the best single number to predict, under a different way of scoring the
          prediction.</strong> If you must guess one constant for every case, the mean makes the squared error
          smallest, the median makes the absolute error smallest, and the mode makes the number of outright misses
          smallest. The derivation is at the bottom of the page; the code shows it on the 500 losses, and shows the
          mode doing the same job as a classification baseline.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeMode} />
        <CodeOutput>{outMode}</CodeOutput>

        <p>
          Predicting the mean wins on squared error and loses on absolute error; predicting the median does the
          reverse. That is what scikit-learn&rsquo;s <code>DummyRegressor</code> strategies are, and it is why a
          baseline&rsquo;s constant should match the metric it will be judged on. The mode of the labels is{" "}
          <code>DummyClassifier</code> with <code>strategy=&quot;most_frequent&quot;</code>, the floor every
          classifier has to clear.
          Here the classes are nearly balanced, and the floor is barely a floor: the training labels lean slightly
          to class 0, your test set happens to lean slightly to class 1, and the baseline scores 0.486, worse than
          a coin flip on this sample. The mode is a strong baseline only when one class dominates. In the{" "}
          <Link href="/learn/asteroid-hazard-capstone" style={link}>asteroid capstone</Link>, where 9.73% of
          approaches are hazardous, predicting the mode scores 90.27% and finds no hazardous asteroid at all.
        </p>

        <h2>How wide is it?</h2>
        <p>
          The simplest spread is the <strong>range</strong>, largest minus smallest, and it is the least useful,
          because it is decided entirely by the two most extreme values. The <strong>standard deviation</strong> is
          the workhorse: square every distance from the mean, average, take the root to get back to the
          data&rsquo;s units. Squaring is what makes it convenient (it is the quantity the algebra of variances, the
          standard error and the normal distribution are all built on) and it is also what makes it fragile, since
          a value twice as far away counts four times as much.
        </p>
        <p>
          The <strong>IQR</strong> is the counting answer: the width of the middle half of the data, untouched by
          whatever happens in the outer quarters. A <strong>box plot</strong> draws exactly these numbers: a box from{" "}
          <M>{String.raw`Q_1`}</M> to <M>{String.raw`Q_3`}</M> with a line at the median, whiskers out to the last
          values within <M>{String.raw`1.5\,\mathrm{IQR}`}</M> of the box, and anything further marked separately.
          That 1.5 is a convention for drawing, not a test; on the 500 losses it marks 37 cases, all of them on the
          high side.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Leave out the five largest losses, one case in a hundred. Which of the four summaries changes the
            most?</>}
          options={["The mean", "The median", "The standard deviation", "The IQR"]}
          nudge="Locked in. Move the slider to 5 and read the tiles."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>Move the slider to 5, then to 50. Then switch to &ldquo;ten numbers&rdquo; and drag the tenth
            from 20 up to 200, watching the mean line leave the cluster behind.</>}
          insight={<>Five cases out of 500 move the standard deviation by almost a fifth and the mean by almost a
            tenth; the median and the IQR move by under 3%. On the ten numbers, one value moves the mean and the
            standard deviation as far as you like, and the median and IQR hardly at all. The bracket for mean ±
            1 sd even reaches below zero, where no loss can be, which is the standard deviation telling you it is
            the wrong summary for this shape.</>}
        >
          <CentreSpreadLab />
        </LabFrame>

        <h2>One bad value can move a mean anywhere</h2>
        <p>
          The ten-number view makes a precise point. Change one value and the mean moves by a tenth of the change,
          with no limit: drag the tenth number to a million and the mean follows it to a hundred thousand. The
          standard deviation is worse, because it squares the distance. The median and the IQR cannot be dragged
          like that. To move the median arbitrarily far you have to corrupt half the data; to move the IQR, a
          quarter. Statisticians call the fraction of values that must go bad before a summary can be pushed
          anywhere its <strong>breakdown point</strong>: essentially zero for the mean and the standard deviation,
          50% for the median, 25% for the IQR.
        </p>
        <p>
          That does not make the median better. It makes it a different summary. The mean of the losses is the
          right number to report as <em>the</em> log-loss, because it is the quantity training minimised and the
          one that adds up across cases: 500 cases at a mean of 0.43 cost 215 in total, and no median can tell you
          that. The median is the right number for &ldquo;what does a typical case look like&rdquo;. On skewed data
          like these, report both, and when the two are far apart, say why: here, a few dozen confidently wrong
          cases.
        </p>

        <Callout color={MINT} title="Leaving out the worst cases is not cleaning">
          <p style={{ marginBottom: 0 }}>
            It is tempting to call the five largest losses outliers and drop them; the mean falls by almost a tenth
            and the model looks better. But these are not recording errors. They are the cases where the model was
            confident and wrong, which is exactly what log-loss exists to punish, and they will keep arriving after
            deployment whether or not the report includes them. The 1.5 × IQR rule does not settle it either: leave
            out the 37 cases it marks and the box tightens, and it marks a fresh batch (try it in the lab). Drop a
            value when you can show it is a mistake in the data. A value that is merely large is information.
          </p>
        </Callout>

        <Callout color={MINT} title="Two libraries, two variances">
          <p>
            One trap is worth knowing before the next page explains it. numpy and pandas do not agree on what
            &ldquo;the variance&rdquo; of a list is:
          </p>
          <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeDdof} />
          <CodeOutput>{outDdof}</CodeOutput>
          <p style={{ marginBottom: 0 }}>
            numpy divides by <M>n</M>, which describes these 500 numbers exactly. pandas divides by{" "}
            <M>{String.raw`n-1`}</M>, which is the better choice when the 500 are a sample and the variance you want is
            the population&rsquo;s. On 500 values the difference is 0.2%; on five fold scores it is 25%. The{" "}
            <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>next page</Link> is about why,
            and the argument is short.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          The same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="11, 7, 5, 11.27, 4.75"
          title="Every summary of one small sample"
          technique="sort first; then centre by balancing, counting and tallying, and spread by squaring and by quartile positions"
          given={<>A price model&rsquo;s absolute errors on eight houses, in thousands of dollars, are 3, 5, 5, 6, 8, 9,
            12, 40. Find the mean, median and mode, the standard deviation, and the IQR.</>}
          read={<>Five definitions applied to one list. The point of doing them together is to see how differently
            they treat the 40.</>}
          plan={<>Sort (already done), then compute each from its definition. For the quartiles use the position rule{" "}
            <M>{String.raw`q(n-1)`}</M>: with <M>{String.raw`n = 8`}</M>, <M>{String.raw`Q_1`}</M> sits at position
            1.75 and <M>{String.raw`Q_3`}</M> at 5.25, counting from 0. <em>The alternative</em> for quartiles,
            taking the median of each half, is common in textbooks and gives a slightly different answer here; the
            trap below compares them.</>}
          parts={[
            {
              title: <>Mean, median and mode</>,
              steps: [
                { do: <><strong>Mean:</strong> add up, and divide by 8.</>, math: r`\frac{3 + 5 + 5 + 6 + 8 + 9 + 12 + 40}{8} = \frac{88}{8} = 11` },
                { do: <><strong>Median:</strong> with eight sorted values there’s no middle one. Take the mean of the 4th and the 5th.</>, math: r`\frac{6 + 8}{2} = 7` },
                { do: <><strong>Mode:</strong> the value that comes most often. Only 5 is there twice.</> },
              ],
              so: <>11, 7 and 5</>,
            },
            {
              title: <>The standard deviation</>,
              steps: [
                { do: <>Write down how far each value is from the mean, 11.</>, math: r`-8, \; -6, \; -6, \; -5, \; -3, \; -2, \; 1, \; 29` },
                { do: <>Square them, and add.</>, math: r`64 + 36 + 36 + 25 + 9 + 4 + 1 + 841 = 1016`, why: <>The 40 alone brings 841 of the 1,016.</> },
                { do: <>Divide by 8, since you’re describing just these eight numbers. Then take the root.</>, math: r`s = \sqrt{\frac{1016}{8}} = \sqrt{127} \approx 11.27` },
              ],
              so: <>11.27</>,
            },
            {
              title: <>The IQR</>,
              steps: [
                { do: <>The lower quartile sits a quarter of the way along. Counting from position 0, there are 7 steps to the last value.</>, math: r`0.25 \cdot 7 = 1.75` },
                { do: <>Position 1 holds 5, and position 2 holds 5. So whatever lies between them is 5.</>, math: r`Q_1 = 5` },
                { do: <>The upper quartile sits three quarters along.</>, math: r`0.75 \cdot 7 = 5.25` },
                { do: <>Position 5 holds 9, and position 6 holds 12. Go a quarter of the way from one to the other.</>, math: r`Q_3 = 9 + 0.25 \cdot (12 - 9) = 9.75` },
                { do: <>Subtract.</>, math: r`9.75 - 5 = 4.75` },
              ],
              so: <>4.75</>,
            },
          ]}
          answer={<>Mean 11, median 7, mode 5; standard deviation 11.27, IQR 4.75 (in thousands of dollars).</>}
          check={<>The distances from the mean add to zero: <M>{String.raw`-8-6-6-5-3-2+1+29 = 0`}</M>. And the
            sense check: the mean error of 11 is larger than six of the eight errors, while the median of 7 is a
            typical one. The standard deviation, 11.27, is larger than every distance from the mean except the
            one that caused it.</>}
          trap={<>Quoting an IQR without its convention. The median-of-halves rule gives{" "}
            <M>{String.raw`Q_3 = (9 + 12)/2 = 10.5`}</M> and an IQR of 5.5, not 4.75. Both are legitimate and both
            converge on large samples; on eight values they differ by 16%. Say which one you used, and when you
            compare with someone else&rsquo;s number, check theirs.</>}
        />

        <Worked
          n={2}
          verify="0.6214, 0.3123, 0.9396, 0.6221"
          title="Changing units without the data"
          technique="summaries follow a rescaling or a shift of the data: centre and spread scale by the factor, only the centre shifts"
          given={<>The 500 losses above are in nats (natural logarithms). A report wants them in bits, which means
            dividing every loss by <M>{String.raw`\ln 2 \approx 0.6931`}</M>. In nats the mean is 0.4307, the median
            0.2165, the standard deviation 0.6513 and the IQR 0.4312. Give all four in bits.</>}
          read={<>You have the summaries, not the 500 values. The question is whether summaries can be converted
            directly.</>}
          plan={<>Every value is multiplied by the same constant <M>{String.raw`b = 1/\ln 2`}</M>. The mean is a sum
            divided by <M>n</M>, so it scales by <M>b</M>. The sorted order is unchanged, so the median and both
            quartiles scale by <M>b</M>, and so does their difference. Every distance from the mean scales by{" "}
            <M>b</M>, so the standard deviation does too. <em>The slow route</em>, re-running the computation on
            500 converted values, gives the same four numbers.</>}
          steps={[
            { do: <>Every single loss is divided by 0.6931. What does that do to the summaries?</> },
            { do: <><strong>Mean and median.</strong> The sum is divided by that number, so the mean is too. And the order stays the same, so the value in the middle is still in the middle.</>, math: r`\frac{0.4307}{0.6931} = 0.6214, \qquad \frac{0.2165}{0.6931} = 0.3123` },
            { do: <><strong>Standard deviation and IQR.</strong> Every distance between two values is divided by that number, so both spreads are too.</>, math: r`\frac{0.6513}{0.6931} = 0.9396, \qquad \frac{0.4312}{0.6931} = 0.6221`, why: <>The variance would have to be divided by <M>{r`0.6931^2`}</M>, since it’s made of squares.</> },
          ]}
          answer={<>In bits: mean 0.6214, median 0.3123, standard deviation 0.9396, IQR 0.6221.</>}
          check={<>Ratios do not care about units. The standard deviation is 1.512 times the mean in nats (
            <M>{String.raw`0.6513/0.4307`}</M>) and 1.512 times the mean in bits (<M>{String.raw`0.9396/0.6214`}</M>).</>}
          trap={<>Assuming every summary passes through every transformation. A rescaling or a shift is linear and
            they all pass through, except that a shift leaves the spreads alone. A curved transformation is
            different: the median of the log of the values is the log of the median, because sorting survives any
            increasing function, but the mean of the logs is <em>not</em> the log of the mean. Take the log of the
            mean loss and you do not get the mean log-loss.</>}
        />

        <Worked
          n={3}
          verify="66914.29, 76914.29, 125.71, 180"
          title="Which constant should a baseline predict?"
          technique="the mean minimises squared error, the median absolute error; MSE(c) = s² + (x̄ − c)² saves the second sum"
          given={<>A baseline price model predicts one constant for every house. The training prices, in thousands
            of dollars, are 200, 220, 240, 250, 270, 290 and 980. Compute the mean squared error and the mean
            absolute error of predicting the mean, and of predicting the median.</>}
          read={<>Four numbers, and the real question behind them: does the choice of constant depend on the
            metric?</>}
          plan={<>The mean is 350 and the median 250. The mean squared error of predicting the mean is just the
            variance. For the median, rather than squaring seven new distances, use the decomposition{" "}
            <M>{String.raw`\mathrm{MSE}(c) = s^2 + (\bar x - c)^2`}</M> (problem 10 and the proof below derive it).
            Absolute errors have no such shortcut, so sum them directly.</>}
          parts={[
            {
              title: <>The two candidates</>,
              steps: [
                { do: <>The mean:</>, math: r`\frac{200 + 220 + 240 + 250 + 270 + 290 + 980}{7} = \frac{2450}{7} = 350` },
                { do: <>The median is the 4th of the seven sorted values.</> },
              ],
              so: <>350 and 250</>,
            },
            {
              title: <>The squared error</>,
              steps: [
                { do: <><strong>Predict the mean.</strong> Write down the distances from 350.</>, math: r`-150, \; -130, \; -110, \; -100, \; -80, \; -60, \; 630` },
                { do: <>Square them, add, and divide by 7.</>, math: r`\frac{468\,400}{7} = 66\,914.29` },
                { do: <><strong>Predict the median.</strong> You needn’t square everything again. For any constant <M>{r`c`}</M>, the squared error is the one of the mean, plus the squared distance between <M>{r`c`}</M> and the mean.</>, math: r`66\,914.29 + (350 - 250)^2 = 76\,914.29` },
              ],
              so: <>66,914.29 for the mean, and 76,914.29 for the median</>,
            },
            {
              title: <>The absolute error</>,
              steps: [
                { do: <><strong>Predict the mean.</strong> Take the distances from above, without their signs.</>, math: r`\frac{150 + 130 + 110 + 100 + 80 + 60 + 630}{7} = \frac{1260}{7} = 180` },
                { do: <><strong>Predict the median.</strong> Now the distances from 250.</>, math: r`\frac{50 + 30 + 10 + 0 + 20 + 40 + 730}{7} = \frac{880}{7} = 125.71` },
              ],
              so: <>180 for the mean, and 125.71 for the median. Each one wins by its own ruler.</>,
            },
          ]}
          answer={<>Predicting the mean: MSE 66,914.29 and MAE 180. Predicting the median: MSE 76,914.29 and MAE
            125.71. Each constant wins under its own metric and loses under the other.</>}
          check={<>The 500 losses in the code above show the same crossing at a different scale: the mean wins on
            squared error (0.4241 against 0.4700) and the median on absolute error (0.3467 against 0.3972). And the
            squared-error gap, 10,000, is exactly <M>{String.raw`(350-250)^2`}</M>, as the decomposition says it
            must be.</>}
          trap={<>Judging a mean-predicting baseline by mean absolute error, or a median-predicting one by squared
            error, and concluding that the model beats &ldquo;the baseline&rdquo; comfortably. The fair baseline
            for MAE is the median; against the wrong one, a model can look 40% better here while doing nothing.</>}
        />

        <Worked
          n={4}
          verify="0.4307, 0.3928, 0.0971"
          title="How much do five cases matter?"
          technique="work with totals: a mean is a total in disguise, and removing values is subtraction"
          given={<>The 500 per-case losses sum to 215.36. The five largest are 5.084, 4.206, 4.099, 3.922 and 3.598.
            Find (a) the mean loss, (b) the mean of the other 495, and (c) the five&rsquo;s share of the total.</>}
          read={<>A sensitivity question: how much of the headline number rests on one case in a hundred?</>}
          plan={<>Everything here is arithmetic on totals. The five sum to 20.909; subtract from the total and
            divide by the new count. <em>The alternative</em> of recomputing over 495 values gives the same answer
            and needs data you do not have.</>}
          steps={[
            { do: <><strong>(a)</strong> Divide the total by the number of cases.</>, math: r`\frac{215.36}{500} = 0.4307` },
            { do: <><strong>(b)</strong> Add up the five largest.</>, math: r`5.084 + 4.206 + 4.099 + 3.922 + 3.598 = 20.909` },
            { do: <>Take them out of the total, and divide by the 495 that are left.</>, math: r`\frac{215.36 - 20.909}{495} = \frac{194.451}{495} = 0.3928` },
            { do: <><strong>(c)</strong> Divide the five by the total.</>, math: r`\frac{20.909}{215.36} = 0.0971`, why: <>One case in a hundred makes almost 10% of the loss.</> },
          ]}
          answer={<>(a) 0.4307, (b) 0.3928, (c) 9.7% of the total.</>}
          check={<>Set the lab&rsquo;s slider to 5: the mean tile reads 0.3928. And the code output above printed the
            9.7% directly.</>}
          trap={<>Reporting 0.3928 as the model&rsquo;s log-loss because the five &ldquo;distort&rdquo; the
            average. The callout above says why not: they are the most informative cases in the set. The honest
            report is 0.4307, with the median of 0.2165 beside it if the typical case matters.</>}
        />

        <Practice
          problems={CENTRE_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Variance and standard deviation divide by <M>n</M> throughout, and
            quartiles use the position rule from the top of the page. The third band has progressive hints: take
            the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>
          Each of the last four problems hands you summaries instead of data, or a sum that is tedious to compute
          directly, and each yields to one structural fact:
        </p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>The error of any constant is spread plus miss.</strong>{" "}
            <M>{String.raw`\frac1n\sum(x_i - c)^2 = s^2 + (\bar x - c)^2`}</M>. The cross term dies because distances
            from the mean sum to zero. This one identity is the skeleton of the bias–variance decomposition.
          </li>
          <li>
            <strong>Absolute distance prefers the median, and pairs from the outside in.</strong> A sum of{" "}
            <M>{String.raw`|x_i - c|`}</M> is minimised at the median, and pairing the smallest with the largest turns
            the minimum into a sum of gaps.
          </li>
          <li>
            <strong>Pooled variance is within plus between.</strong> The spread of a combined sample is the average
            spread inside the groups plus the spread of the group means. Averaging the variances alone always
            undershoots when the means differ.
          </li>
          <li>
            <strong>Summaries are sums in disguise.</strong> A mean is <M>{String.raw`\sum x / n`}</M>, and a variance
            with a mean is <M>{String.raw`\sum x^2`}</M> in disguise. To add, remove or correct a value, recover the
            sums, edit them, convert back.
          </li>
        </ul>

        <Proof title="each centre is the best constant under its own loss">
          <p>
            Fix the values <M>{String.raw`x_1, \dots, x_n`}</M> and ask which single number <M>c</M> describes them
            best. &ldquo;Best&rdquo; needs a loss, and each of the three common ones has its own answer.
          </p>
          <p>
            <strong>Squared error → the mean.</strong> Write <M>{String.raw`x_i - c = (x_i - \bar x) + (\bar x - c)`}</M>{" "}
            and expand:
          </p>
          <MathBlock>{String.raw`\frac1n\sum_i (x_i - c)^2 = \frac1n\sum_i (x_i - \bar x)^2 + \frac{2(\bar x - c)}{n}\sum_i (x_i - \bar x) + (\bar x - c)^2 = s^2 + (\bar x - c)^2,`}</MathBlock>
          <p>
            because <M>{String.raw`\sum_i (x_i - \bar x) = n\bar x - n\bar x = 0`}</M>. The first term does not involve{" "}
            <M>c</M>; the second is zero exactly when <M>{String.raw`c = \bar x`}</M> and positive otherwise. So the
            mean is the unique minimiser, and the minimum value is the variance.
          </p>
          <p>
            <strong>Absolute error → the median.</strong> Let <M>{String.raw`g(c) = \sum_i |x_i - c|`}</M>. Away from the
            data points each term has slope <M>{String.raw`+1`}</M> if <M>{String.raw`x_i < c`}</M> and{" "}
            <M>{String.raw`-1`}</M> if <M>{String.raw`x_i > c`}</M>, so
          </p>
          <MathBlock>{String.raw`g'(c) = \#\{i : x_i < c\} - \#\{i : x_i > c\}.`}</MathBlock>
          <p>
            Moving right lowers <M>g</M> while more points lie ahead than behind, and raises it once more lie behind.
            The turn happens where the counts balance, which is the median. For even <M>n</M> the slope is exactly 0
            on the whole stretch between the two middle values, so every point there is a minimiser; the usual
            median, their average, is one choice among them. <M>g</M> has corners at the data points, which is why
            this is argued with slopes on each side rather than by setting a derivative to zero, as on the{" "}
            <Link href="/learn/math-foundations/derivatives" style={link}>derivatives page</Link>.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Zero–one error → the mode.</strong> Score a guess 1 for every value it does not equal exactly:{" "}
            <M>{String.raw`h(c) = \#\{i : x_i \ne c\} = n - \#\{i : x_i = c\}`}</M>. That is smallest when{" "}
            <M>c</M> equals the most frequent value. So the choice of a summary of centre is a choice of loss, made
            whether or not anyone says so, and a baseline that predicts a constant should predict the one its
            metric rewards.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            These summaries describe the sample in front of you. Inference wants more: the mean and variance of the
            whole population, estimated from the sample. Used that way the sample mean turns out to be a fair
            estimate and the sample variance, divided by <M>n</M>, a slightly low one, which is where pandas&rsquo;{" "}
            <M>{String.raw`n-1`}</M> comes from. The next page makes &ldquo;fair&rdquo; and &ldquo;slightly
            low&rdquo; precise: <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>Estimators,
            bias and the n − 1</Link>.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Every score is a sample", href: "/learn/statistical-inference" },
            { label: "Expectation & variance", href: "/learn/math-foundations/expectation-and-variance" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "RMSE vs MAE", href: "/learn/linear-regression/rmse-vs-mae" },
            { label: "Robust scaling and outliers", href: "/learn/data-workflow/preprocessing-is-modelling" },
            { label: "Asteroid-hazard capstone", href: "/learn/asteroid-hazard-capstone" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference", label: "Every score is a sample" }}
          next={{ href: "/learn/statistical-inference/estimators-and-bias", label: "Estimators, bias and the n − 1" }}
        />
      </div>
    </article>
  );
}

const codeSummary = `# The model's loss on each of your 500 test cases: minus the log of the probability
# it gave to the class that turned out to be true. Confident and right costs almost nothing.
p_true = model.predict_proba(X_world[test])[np.arange(500), y_world[test]]
loss = -np.log(p_true)

x = np.sort(loss)
n = len(x)
mean = x.sum() / n
median = (x[n // 2 - 1] + x[n // 2]) / 2       # n is even: average the two middle values
sd = (((x - mean) ** 2).sum() / n) ** 0.5      # root of the mean squared distance from the mean

def quantile(q):                               # position q(n-1), counting from 0, interpolated
    pos = q * (n - 1)
    lo = int(pos)
    return x[lo] + (pos - lo) * (x[lo + 1] - x[lo])

q1, q3 = quantile(0.25), quantile(0.75)
wrong = model.predict(X_world[test]) != y_world[test]
print(f"mean   {mean:.4f}    median {median:.4f}")
print(f"sd     {sd:.4f}    IQR    {q3 - q1:.4f}  (quartiles {q1:.4f} and {q3:.4f})")
print(f"the largest loss is {x[-1]:.3f}; the 5 largest carry {x[-5:].sum() / x.sum():.1%} of the total")
print(f"the 1.5 x IQR rule marks {(x > q3 + 1.5 * (q3 - q1)).sum()} cases above the box, {(x < q1 - 1.5 * (q3 - q1)).sum()} below")
print(f"{wrong.sum()} wrong cases average {loss[wrong].mean():.3f}; {(~wrong).sum()} right ones, {loss[~wrong].mean():.3f}")`;

const codeSummaryLib = `from sklearn.metrics import log_loss

p_true = model.predict_proba(X_world[test])[np.arange(500), y_world[test]]
loss = -np.log(p_true)

# sklearn's log_loss is exactly the mean of these 500 numbers
mean = log_loss(y_world[test], model.predict_proba(X_world[test]))
q1, q3 = np.percentile(loss, [25, 75])         # numpy's default: the same position rule
lo, hi = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
wrong = model.predict(X_world[test]) != y_world[test]
print(f"mean   {mean:.4f}    median {np.median(loss):.4f}")
print(f"sd     {loss.std():.4f}    IQR    {q3 - q1:.4f}  (quartiles {q1:.4f} and {q3:.4f})")
print(f"the largest loss is {loss.max():.3f}; the 5 largest carry {np.sort(loss)[-5:].sum() / loss.sum():.1%} of the total")
print(f"the 1.5 x IQR rule marks {(loss > hi).sum()} cases above the box, {(loss < lo).sum()} below")
print(f"{wrong.sum()} wrong cases average {loss[wrong].mean():.3f}; {(~wrong).sum()} right ones, {loss[~wrong].mean():.3f}")`;

const outSummary = `mean   0.4307    median 0.2165
sd     0.6513    IQR    0.4312  (quartiles 0.0783 and 0.5095)
the largest loss is 5.084; the 5 largest carry 9.7% of the total
the 1.5 x IQR rule marks 37 cases above the box, 0 below
88 wrong cases average 1.476; 412 right ones, 0.207`;

const codeMode = `from sklearn.dummy import DummyClassifier, DummyRegressor

# The mode of the training labels is the most common class. Predicting it for everyone is a baseline.
counts = np.bincount(y_train)
print(f"training labels: {counts[0]} of class 0, {counts[1]} of class 1 -> the mode is class {counts.argmax()}")
dummy = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print(f"always predicting it is right on {dummy.score(X_world[test], y_world[test]):.3f} of your test set")
print()

# The best single number to predict for the 500 losses depends on how the prediction is scored.
loss = -np.log(model.predict_proba(X_world[test])[np.arange(500), y_world[test]])
for strategy in ("mean", "median"):
    c = DummyRegressor(strategy=strategy).fit(np.zeros((500, 1)), loss).predict([[0]])[0]
    print(f"predict the {strategy:<6} {c:.4f}:  squared error {np.mean((loss - c) ** 2):.4f}"
          f"   absolute error {np.mean(np.abs(loss - c)):.4f}")`;

const outMode = `training labels: 1022 of class 0, 978 of class 1 -> the mode is class 0
always predicting it is right on 0.486 of your test set

predict the mean   0.4307:  squared error 0.4241   absolute error 0.3972
predict the median 0.2165:  squared error 0.4700   absolute error 0.3467`;

const codeDdof = `import pandas as pd

loss = -np.log(model.predict_proba(X_world[test])[np.arange(500), y_world[test]])

# One list of 500 numbers, two libraries, two "variances".
print(f"{'numpy   np.var(loss)':<30}{np.var(loss):.5f}   divides by n = 500")
print(f"{'pandas  Series.var()':<30}{pd.Series(loss).var():.5f}   divides by n - 1 = 499")
print(f"{'numpy   np.var(loss, ddof=1)':<30}{np.var(loss, ddof=1):.5f}   the same as pandas")`;

const outDdof = `numpy   np.var(loss)          0.42414   divides by n = 500
pandas  Series.var()          0.42499   divides by n - 1 = 499
numpy   np.var(loss, ddof=1)  0.42499   the same as pandas`;
