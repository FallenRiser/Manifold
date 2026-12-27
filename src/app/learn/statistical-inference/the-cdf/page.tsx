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
import CdfLab from "@/components/labs/CdfLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { CDF_PROBLEMS } from "@/content/inference/cdf";

const r = String.raw;
export const metadata = {
  title: "The CDF and its inverse — Manifold",
  description:
    "One function holds every probability about a random variable: F(x) = P(X ≤ x). Read forwards it turns a value into a probability, which is what every p-value is; read backwards it turns a probability into a value, which is what every quantile and critical value is. Worked on a test-set score, whose CDF is a staircase, and on a per-case loss, whose CDF is a curve that reads the model's accuracy at ln 2. Four worked examples, then thirteen problems with complete solutions.",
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

export default function TheCdfPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>The CDF and its inverse</>}
        intro={<>The first page asked how unusual it is for a test set to score 412 when the truth is 421.5 on average,
          and left the question half answered. This page builds the tool that answers it, and every question like it: a
          single function that holds every probability you could ask about a random variable. Read forwards, it turns a
          value into a probability, and every p-value in the chapters ahead is such a reading. Read backwards, it turns
          a probability into a value, and every critical value is that.</>}
      />

      <div className="lesson">
        <h2>One function holds every probability</h2>
        <p>
          Take the random variable from the <Link href="/learn/statistical-inference" style={link}>first page</Link>:{" "}
          <M>K</M>, the number right on a test set of 500 drawn from the world. Every question about <M>K</M>, whether
          it is 412 or fewer, more than 430, or somewhere between, comes down to the same kind of number: the chance
          that <M>K</M> lands at or below some value. Record that chance for every value and you have the{" "}
          <strong>cumulative distribution function</strong>, <M>{String.raw`F(k) = P(K \le k)`}</M>. The cell finds it
          two ways: by drawing 10,000 test sets and counting, and exactly, by counting the ways to choose 500 cases.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeScore} withLibrary={codeScoreLib} />
        <CodeOutput label="output · both tabs print this">{outScore}</CodeOutput>

        <p>
          The two columns agree to within the luck of 10,000 draws. The last two lines answer the first page&rsquo;s
          question in both directions. A test set as low as yours, 412 or fewer, turns up 13.5% of the time when the
          true accuracy is 0.84293, which is unremarkable. And the score below which only one test set in twenty falls
          is 408.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            The <strong>cumulative distribution function</strong> of a random variable <M>X</M> is{" "}
            <M>{String.raw`F(x) = P(X \le x)`}</M>. It starts at 0 far to the left, ends at 1 far to the right, never
            decreases, and holds every probability about <M>X</M>:
          </p>
          <MathBlock>{String.raw`P(a < X \le b) = F(b) - F(a), \qquad P(X > x) = 1 - F(x).`}</MathBlock>
          <p>
            If <M>X</M> is <strong>discrete</strong>, <M>F</M> is a staircase that jumps by <M>{String.raw`P(X = x)`}</M>{" "}
            at each value <M>x</M>, so &le; and &lt; differ: <M>{String.raw`P(X < x) = F(x) - P(X = x)`}</M>. If <M>X</M> is{" "}
            <strong>continuous</strong>, <M>F</M> is a curve whose slope is the density, <M>{String.raw`f = F'`}</M>; a
            single point carries no probability, and &le; and &lt; agree.
          </p>
          <p>
            The <strong>quantile function</strong> runs it backwards: <M>{String.raw`Q(u)`}</M> is the smallest{" "}
            <M>x</M> with <M>{String.raw`F(x) \ge u`}</M>. The median is <M>{String.raw`Q(0.5)`}</M>, and the 99th
            percentile is <M>{String.raw`Q(0.99)`}</M>.
          </p>
        </div>

        <h2>Staircases and curves</h2>
        <p>
          <M>K</M> can only be a whole number, so its CDF climbs in steps: flat between whole numbers, jumping at each
          one by the chance of that exact score. The jump at 412 is <M>{String.raw`P(K = 412) = 0.0243`}</M>, the gap
          between <M>{String.raw`F(412) = 0.1352`}</M> and <M>{String.raw`F(411) = 0.1110`}</M>. That is why the
          inequality sign matters. &ldquo;At most 412&rdquo; includes the jump and &ldquo;fewer than 412&rdquo; does
          not, and the two answers differ by nearly a fifth. Putting an endpoint on the wrong side is the commonest
          mistake with a discrete CDF, and the second band of problems is built around it.
        </p>
        <p>
          Now take one case&rsquo;s loss, <M>L</M>, drawn at random from the world&rsquo;s 100,000. Strictly it is
          discrete too, with 100,000 possible values, but each step is a hundred-thousandth high, and to the eye the CDF
          is a curve. That is the continuous picture. <M>F</M> rises smoothly; its slope is the density, steep where
          losses crowd together near zero and almost flat in the long tail; and the chance of any one exact value is
          nil. A histogram is a picture of the slope and the CDF a picture of the running total, and since an area under
          the density is a difference of two CDF values, the CDF lets you skip the integral.
        </p>
        <p>
          One reading of this CDF you already know. The model is right exactly when it gives the true class more than
          half its probability, which is when the loss is below <M>{String.raw`\ln 2 = 0.693`}</M>. So{" "}
          <M>{String.raw`F(\ln 2)`}</M> is the accuracy: the share of the world&rsquo;s losses at or below 0.693 is
          0.84293, to the case.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Half the world&rsquo;s cases cost the model less than 0.18, and the average cost is 0.40. Below what
            loss do 99% of cases fall?</>}
          options={["About 0.8", "About 1.5", "About 3.3", "About 8"]}
          nudge="Locked in. Switch the lab to one case's loss, ask which x has F(x) = u, and slide u to 0.99."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>With the score, slide <M>x</M> from 412 down to 408 and 407 and read the jump each time. Ask which{" "}
            <M>x</M> has <M>{String.raw`F(x) = 0.05`}</M>. Then switch to one case&rsquo;s loss: find{" "}
            <M>{String.raw`Q(0.99)`}</M>, and slide <M>x</M> across 0.69.</>}
          insight={<>The score&rsquo;s CDF climbs in jumps, so &ldquo;at most&rdquo; and &ldquo;fewer than&rdquo; differ
            by a whole bar, and no score has <M>F</M> exactly 0.05: it jumps from 0.0450 at 407 to 0.0573 at 408. The
            loss&rsquo;s CDF is a curve that is almost vertical near zero and nearly flat beyond 2, which is the long tail
            seen from the side: 99% of cases fall below 3.32, eight times the mean. Between 0.69 and 0.70 it passes
            0.8429, the model&rsquo;s accuracy.</>}
        >
          <CdfLab />
        </LabFrame>

        <h2>Running it backwards: quantiles</h2>
        <p>
          Read the CDF from the probability axis instead. Go across at height <M>u</M> until you meet the graph, then
          drop to the value axis: that value is the quantile <M>{String.raw`Q(u)`}</M>. For a smooth, rising curve it is
          simply the inverse function, the <M>x</M> that solves <M>{String.raw`F(x) = u`}</M>. The general definition,
          the smallest <M>x</M> with <M>{String.raw`F(x) \ge u`}</M>, exists for the two places where that picture
          fails. On a staircase, height 0.05 meets a vertical jump rather than the graph, and the definition takes the
          value at the jump: <M>{String.raw`Q(0.05) = 408`}</M>. Where <M>F</M> is flat at exactly height <M>u</M>, a
          whole stretch of <M>x</M> qualifies, and the definition takes its left end.
        </p>
        <p>
          This is also the cleanest statement of what a percentile is, and it settles the question of conventions from
          the <Link href="/learn/statistical-inference/describing-a-sample" style={link}>page on describing a
          sample</Link>. For a list of values, <M>F</M> is the share at or below <M>x</M>, and{" "}
          <M>{String.raw`Q(u)`}</M> is then an actual data point, the one at rank <M>{String.raw`\lceil un \rceil`}</M>.
          That is numpy&rsquo;s <code>method=&quot;inverted_cdf&quot;</code>. Its default instead interpolates between
          neighbours, which is why the two disagree on small samples and agree on large ones:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeLoss} withLibrary={codeLossLib} />
        <CodeOutput label="output · both tabs print this">{outLoss}</CodeOutput>

        <p>
          The median case costs 0.18; the mean, 0.40, sits at the 72nd percentile, pulled up by the tail; and the
          slowest 1% of the climb takes the curve from 3.32 all the way to the largest loss, almost 12. A quantile names
          a point in the distribution in the data&rsquo;s own units, which is why service teams quote a 99th-percentile
          latency rather than a mean, and why a threshold is so often set as one.
        </p>

        <h2>Every p-value is a CDF, every critical value an inverse CDF</h2>
        <p>
          Most of the chapters ahead have one shape. Assume something about the world (the accuracy is 0.84293, the two
          models are equally good) and work out the distribution a statistic would have if that were true. Then compute
          the statistic from the data. A <strong>p-value</strong> asks how far into a tail the result fell. It is the
          assumed distribution&rsquo;s CDF evaluated at what you saw, or one minus it for an upper tail. For your test
          set, assuming an accuracy of 0.84293, the lower-tail p-value is <M>{String.raw`F(412) = 0.1352`}</M>. A{" "}
          <strong>critical value</strong> asks the reverse: where does the tail start? It is a quantile at the chosen
          level, here <M>{String.raw`Q(0.05) = 408`}</M>.
        </p>
        <p>
          The staircase leaves its mark here too. <M>{String.raw`F(407) = 0.0450`}</M> and{" "}
          <M>{String.raw`F(408) = 0.0573`}</M>: no score has exactly a 5% chance of being matched or undercut. A rule
          that rejects the assumption when <M>{String.raw`K \le 407`}</M> wrongly rejects a true one 4.5% of the time;
          the rule <M>{String.raw`K \le 408`}</M>, 5.7%. Tests built on discrete statistics cannot hit their stated level
          exactly, and the usual choice is the cautious one, 407; worked example 3 does the same by hand. The next page
          brings a continuous CDF, the standard normal&rsquo;s <M>{String.raw`\Phi`}</M>, with an inverse that hits any
          level exactly. The 1.96 that everyone quotes is <M>{String.raw`\Phi^{-1}(0.975)`}</M>, the quantile that
          leaves 2.5% above it.
        </p>

        <h2>Uniform in, anything out</h2>
        <p>
          Two facts make <M>F</M> and <M>Q</M> the most useful pair in simulation and testing. First, push a continuous
          random variable through its own CDF and the result is uniform on <M>{String.raw`[0, 1]`}</M>: the chance that{" "}
          <M>X</M> is below its own <M>u</M>-quantile is <M>u</M>, which says exactly that <M>{String.raw`F(X)`}</M> is
          equally likely to land anywhere. Second, run that backwards: feed a uniform random number into <M>Q</M> and
          out comes a draw whose CDF is <M>F</M>. The cell does both with the world&rsquo;s losses:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codePit} />
        <CodeOutput>{outPit}</CodeOutput>

        <p>
          Your 500 test cases&rsquo; losses, pushed through the world&rsquo;s CDF, scatter across ten bins of width 0.1
          with counts from 35 to 73 around the 50 each that perfect evenness would give; the page on{" "}
          <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>chi-squared tests</Link> asks whether
          that much unevenness is luck. And 100,000 uniform numbers pushed through <M>Q</M> come out with
          the world&rsquo;s distribution of losses, median, tail and mean, to within sampling noise. This is how the lab
          on the <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>last page</Link> drew its
          samples, a uniform number and a search through running totals, and it is what numpy&rsquo;s{" "}
          <code>rng.choice</code> does when you pass it probabilities. The first fact is why, when nothing is going on, a
          p-value is equally likely to be anywhere between 0 and 1, so that one test in twenty comes in under 0.05 by
          luck alone (problem 10).
        </p>

        <Callout color={MINT} title="An ROC curve is two CDFs">
          <p>
            A classifier that outputs scores becomes a decision with a threshold <M>t</M>, and both of its error rates
            are CDF readings. The false-positive rate is the share of negatives scoring above <M>t</M>,{" "}
            <M>{String.raw`1 - F_{\text{neg}}(t)`}</M>, and the true-positive rate the share of positives above it,{" "}
            <M>{String.raw`1 - F_{\text{pos}}(t)`}</M>. Sliding <M>t</M> traces the{" "}
            <Link href="/learn/evaluation/roc-auc-and-pr-curves" style={link}>ROC curve</Link>, so the curve is the two
            CDFs plotted against each other, and a budget such as &ldquo;flag at most 5% of negatives&rdquo; is a
            quantile:
          </p>
          <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeRoc} />
          <CodeOutput>{outRoc}</CodeOutput>
          <p style={{ marginBottom: 0 }}>
            The threshold that spends exactly the budget is the negatives&rsquo; 95th percentile, 0.867, and at it the
            model catches 42.1% of positives, the same point scikit-learn&rsquo;s ROC curve lists. The default
            threshold of 0.5 sits far along the curve: 18.1% of negatives flagged, 86.7% of positives caught.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.2, 0.45, 0"
          title="A CDF from a table, and a median that isn't 0.5"
          technique="accumulate the table into F; turn each event into 'at most' readings; Q(u) is the first value where F reaches u"
          given={<>A model server retries a request 0, 1, 2 or 3 times with probabilities 0.5, 0.3, 0.15 and 0.05. Find{" "}
            <M>{String.raw`P(X \ge 2)`}</M>, <M>{String.raw`P(1 \le X \le 2)`}</M> and the median number of retries.</>}
          read={<>Three questions about one discrete variable. The interesting one is the last: the page on describing a
            sample gave this table a median of 0.5.</>}
          plan={<>Build <M>F</M> by running totals, then rewrite each event in terms of &ldquo;at most&rdquo;: on whole
            numbers, <M>{String.raw`X \ge 2`}</M> is the complement of <M>{String.raw`X \le 1`}</M>, and{" "}
            <M>{String.raw`1 \le X`}</M> means <M>{String.raw`X > 0`}</M>. For the median, apply the definition of{" "}
            <M>Q</M> literally. <em>The alternative</em> of adding the table&rsquo;s entries directly gives the same two
            probabilities and is fine for a short table; the CDF route is the one that scales.</>}
          parts={[
            {
              title: <>The CDF</>,
              steps: [
                { do: <><M>{r`F(x)`}</M> is the chance of at most <M>{r`x`}</M>. So add up the table from the left.</>, math: r`\begin{array}{c|cccc} x & 0 & 1 & 2 & 3 \\ \hline P(X = x) & 0.5 & 0.3 & 0.15 & 0.05 \\ F(x) & 0.5 & 0.8 & 0.95 & 1 \end{array}` },
              ],
            },
            {
              title: <>The two probabilities</>,
              steps: [
                { do: <>“At least 2” is the opposite of “at most 1”.</>, math: r`P(X \ge 2) = 1 - F(1) = 1 - 0.8 = 0.2` },
                { do: <>“1 or 2” is “at most 2”, without “at most 0”.</>, math: r`P(1 \le X \le 2) = F(2) - F(0) = 0.95 - 0.5 = 0.45` },
              ],
              so: <>0.2 and 0.45</>,
            },
            {
              title: <>The median</>,
              steps: [
                { do: <>It’s the smallest value at which <M>{r`F`}</M> has reached 0.5. <M>{r`F(0)`}</M> is 0.5 already.</> },
              ],
              so: <>0</>,
            },
          ]}
          answer={<><M>{String.raw`P(X \ge 2) = 0.2`}</M>, <M>{String.raw`P(1 \le X \le 2) = 0.45`}</M>, and the median by
            the quantile function is 0.</>}
          check={<>Add the table directly: <M>{String.raw`0.15 + 0.05 = 0.2`}</M> and <M>{String.raw`0.3 + 0.15 = 0.45`}</M>.
            For the median, exactly half the requests have no retry, so any number from 0 up to 1 splits them in half.
            The quantile function takes the left end of that flat stretch, 0, and the middle-of-two-values rule takes its
            midpoint, 0.5.</>}
          trap={<>Treating either median as the wrong one. When <M>F</M> sits at exactly 0.5 along a whole stretch,
            &ldquo;the median&rdquo; is an interval, and conventions pick different points of it. The quantile
            function&rsquo;s choice has one virtue the others lack: it is always a value the variable can take.</>}
        />

        <Worked
          n={2}
          verify="0.4712, 34.66, 230.26"
          title="Latency: an area, a median and a p99 from one formula"
          technique="P(a < X ≤ b) = F(b) − F(a) skips the integral; quantiles solve F(x) = u"
          given={<>A model server&rsquo;s response time, in milliseconds, has CDF <M>{String.raw`F(t) = 1 - e^{-t/50}`}</M>{" "}
            for <M>{String.raw`t \ge 0`}</M>. Find the chance a response takes between 25 and 100 ms, the median response
            time, and the 99th percentile.</>}
          read={<>A continuous variable given by its CDF. Each question is a reading forwards or a reading backwards.</>}
          plan={<>The interval is a difference of two CDF values. The two percentiles solve{" "}
            <M>{String.raw`F(t) = u`}</M>, which here can be done by hand. <em>The alternative</em> is to integrate the
            density <M>{String.raw`f(t) = e^{-t/50}/50`}</M> from 25 to 100, which lands on the same difference.</>}
          parts={[
            {
              title: <>Between 25 and 100 ms</>,
              steps: [
                { do: <>Take the CDF at both ends, and subtract.</>, math: r`F(100) - F(25) = (1 - e^{-100/50}) - (1 - e^{-25/50})` },
                { do: <>The two 1s cancel.</>, math: r`e^{-0.5} - e^{-2} = 0.6065 - 0.1353 = 0.4712` },
              ],
              so: <>47.1%</>,
            },
            {
              title: <>Median and 99th percentile</>,
              steps: [
                { do: <>Now go backwards: which <M>{r`t`}</M> has <M>{r`F(t) = u`}</M>?</>, math: r`1 - e^{-t/50} = u` },
                { do: <>Bring the power to one side.</>, math: r`e^{-t/50} = 1 - u` },
                { do: <>Take the logarithm, and multiply by −50.</>, math: r`t = -50\ln(1 - u)` },
                { do: <>For the median, <M>{r`u = 0.5`}</M>.</>, math: r`t = -50\ln 0.5 = 34.66` },
                { do: <>For the 99th percentile, <M>{r`u = 0.99`}</M>.</>, math: r`t = -50\ln 0.01 = 230.26` },
              ],
              so: <>34.66 ms and 230.26 ms</>,
            },
          ]}
          answer={<>47.1% of responses take between 25 and 100 ms; the median is 34.66 ms and the 99th percentile
            230.26 ms.</>}
          check={<>Feed the answers back in: <M>{String.raw`F(34.66) = 1 - e^{-0.693} = 0.5`}</M> and{" "}
            <M>{String.raw`F(230.26) = 1 - e^{-4.605} = 0.99`}</M>. The mean of this distribution is 50 ms (problem 7),
            above the median, the same shape as the losses: a long right tail pulls the mean up.</>}
          trap={<>Quoting the mean as &ldquo;a typical response&rdquo;. Half the responses beat 34.66 ms, and the slowest
            1% take over four and a half times the mean. When a tail matters, report the quantiles that describe it.</>}
        />

        <Worked
          n={3}
          verify="0.0702, 6, 0.0128"
          title="Is 7 out of 10 surprising for a 90% model?"
          technique="a p-value is F at the observation; a critical value is the last step of F still at or below α"
          given={<>A model is said to be right 90% of the time. On 10 new cases it gets 7 right. If the claim is true, the
            number right <M>K</M> has <M>{String.raw`P(K = k) = \binom{10}{k}0.9^k\,0.1^{10-k}`}</M>. How likely is a
            score of 7 or fewer? What is the largest score <M>c</M> with <M>{String.raw`P(K \le c) \le 0.05`}</M>, and
            how often does &ldquo;reject the claim when <M>{String.raw`K \le c`}</M>&rdquo; reject it when it is true?</>}
          read={<>A p-value and a critical value for a small discrete test, small enough to do by hand and to watch the
            staircase at work.</>}
          plan={<>The lower tail <M>{String.raw`F(7)`}</M> has eight terms; its complement has three, so compute those.
            Then step down one value at a time until <M>F</M> falls to 0.05 or below.</>}
          parts={[
            {
              title: <>7 or fewer</>,
              steps: [
                { do: <>That’s eight terms, from 0 to 7. The opposite, 8 or more, has only three.</>, math: r`\begin{aligned}P(10) &= 0.9^{10} = 0.3487\\ P(9) &= 10 \cdot 0.9^9 \cdot 0.1 = 0.3874\\ P(8) &= 45 \cdot 0.9^8 \cdot 0.1^2 = 0.1937\end{aligned}` },
                { do: <>Take them away from 1.</>, math: r`1 - (0.3487 + 0.3874 + 0.1937) = 0.0702` },
              ],
              so: <>0.0702</>,
            },
            {
              title: <>The critical value</>,
              steps: [
                { do: <><M>{r`F(7)`}</M> is 0.0702, and that’s more than 0.05. So go one lower. Find the chance of exactly 7.</>, math: r`P(7) = 120 \cdot 0.9^7 \cdot 0.1^3 = 0.0574` },
                { do: <>Take it away.</>, math: r`F(6) = 0.0702 - 0.0574 = 0.0128` },
                { do: <>That’s below 0.05. So <M>{r`c = 6`}</M>.</> },
              ],
              so: <>6. The rule rejects a true claim in 1.28% of the cases.</>,
            },
          ]}
          answer={<>A score of 7 or fewer has probability 0.0702 if the claim is true. The critical value is 6, and
            &ldquo;reject when <M>{String.raw`K \le 6`}</M>&rdquo; rejects a true claim only 1.28% of the time.</>}
          check={<>The staircase explains the 1.28%: <M>F</M> jumps from 0.0128 straight to 0.0702, so no rule on ten
            cases has a size between them. The world&rsquo;s 500-case score does the same on a finer scale, from 0.0450
            at 407 to 0.0573 at 408.</>}
          trap={<>Reading 0.0702 as &ldquo;a 7% chance the claim is true&rdquo;. It is the chance of a score this low{" "}
            <em>if</em> the claim is true, a statement about scores, not about the claim. The chapter on tests is largely
            about keeping those two apart.</>}
        />

        <Worked
          n={4}
          verify="0.9, 0.19, 0.7764, 0.3972"
          title="A false-positive budget is a quantile"
          technique="threshold = a quantile of the negatives' scores; recall = 1 − the positives' CDF there"
          given={<>A fraud model&rsquo;s scores on legitimate transactions have CDF{" "}
            <M>{String.raw`F_0(s) = 1 - (1 - s)^2`}</M> on <M>{String.raw`[0, 1]`}</M>, and on fraudulent ones{" "}
            <M>{String.raw`F_1(s) = s^2`}</M>. Choose the threshold that flags 1% of legitimate transactions, and find
            the share of fraud it catches. Repeat for a 5% budget.</>}
          read={<>Two CDFs and a budget. The budget fixes the threshold through one distribution; the threshold fixes the
            catch rate through the other.</>}
          plan={<>&ldquo;Flags 1% of legitimate&rdquo; means <M>{String.raw`1 - F_0(t) = 0.01`}</M>, so{" "}
            <M>t</M> is the 0.99 quantile of the legitimate scores. Then recall is <M>{String.raw`1 - F_1(t)`}</M>.</>}
          parts={[
            {
              title: <>A budget of 1%</>,
              steps: [
                { do: <>“Flagged” means a score above the threshold <M>{r`t`}</M>. For the legitimate ones, that should happen with chance 0.01.</>, math: r`1 - F_0(t) = (1 - t)^2 = 0.01` },
                { do: <>Take the root.</>, math: r`1 - t = 0.1 \;\Rightarrow\; t = 0.9` },
                { do: <>Which share of the fraud lies above that?</>, math: r`1 - F_1(0.9) = 1 - 0.9^2 = 1 - 0.81 = 0.19` },
              ],
              so: <>Threshold 0.9, and 19% of the fraud is caught</>,
            },
            {
              title: <>A budget of 5%</>,
              steps: [
                { do: <>The same with 0.05.</>, math: r`(1 - t)^2 = 0.05 \;\Rightarrow\; t = 1 - \sqrt{0.05} = 0.7764` },
                { do: <>The fraud above it:</>, math: r`1 - 0.7764^2 = 0.3972` },
              ],
              so: <>Threshold 0.7764, and 39.7% of the fraud is caught</>,
            },
          ]}
          answer={<>A 1% budget means a threshold of 0.9 and catches 19% of fraud; a 5% budget means 0.7764 and catches
            39.7%.</>}
          check={<>These are two points on this model&rsquo;s ROC curve, (0.01, 0.19) and (0.05, 0.3972). Five times the
            false alarms buys about twice the catch, the same diminishing return the world&rsquo;s model shows in the
            callout above.</>}
          trap={<>Setting the threshold on all transactions together. The budget is about legitimate ones only, so the
            quantile must come from their scores. On a dataset where fraud is rare the two quantiles nearly coincide, and
            the mistake goes unnoticed until the fraud rate changes.</>}
        />

        <Practice
          problems={CDF_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>{String.raw`F(x) = P(X \le x)`}</M>, and <M>{String.raw`Q(u)`}</M> is the
            smallest <M>x</M> with <M>{String.raw`F(x) \ge u`}</M>. The third band has progressive hints: take the first
            early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Turn an extreme into an &ldquo;every one&rdquo; event.</strong> The largest of <M>n</M> values is at
            most <M>x</M> only if every value is, so its CDF is <M>{String.raw`F^n`}</M>; the smallest exceeds <M>x</M>{" "}
            only if every value does, so its CDF is <M>{String.raw`1 - (1 - F)^n`}</M>; and &ldquo;at least one&rdquo; is
            one minus &ldquo;none&rdquo;.
          </li>
          <li>
            <strong><M>{String.raw`F(X)`}</M> is uniform, and <M>{String.raw`Q(U)`}</M> has CDF <M>F</M>.</strong> The
            first makes every p-value under a true assumption a uniform number; the second turns any uniform number into
            a draw from any distribution.
          </li>
          <li>
            <strong>Monotone maps carry quantiles, not means.</strong> An increasing map sends the <M>u</M>-quantile to the
            <M>u</M>-quantile; a decreasing one sends it to the <M>{String.raw`(1-u)`}</M>-quantile. Means follow
            neither.
          </li>
        </ul>

        <Proof title="why a CDF behaves, and why Q(U) and F(X) work">
          <p>
            <strong>The shape of F.</strong> For <M>{String.raw`x \le y`}</M> the event <M>{String.raw`\{X \le x\}`}</M>{" "}
            sits inside <M>{String.raw`\{X \le y\}`}</M>, so <M>{String.raw`F(x) \le F(y)`}</M>. As <M>x</M> grows the
            events grow to everything, and as it falls they shrink to nothing, so <M>F</M> runs from 0 to 1. The events{" "}
            <M>{String.raw`\{X \le x + 1/m\}`}</M> shrink to <M>{String.raw`\{X \le x\}`}</M> as <M>m</M> grows, so{" "}
            <M>{String.raw`F(x + 1/m) \to F(x)`}</M>: <M>F</M> is continuous from the right. From the left, the events{" "}
            <M>{String.raw`\{X \le x - 1/m\}`}</M> grow only to <M>{String.raw`\{X < x\}`}</M>, so the left limit is{" "}
            <M>{String.raw`P(X < x)`}</M> and the jump at <M>x</M> is <M>{String.raw`P(X = x)`}</M>. And{" "}
            <M>{String.raw`\{X \le b\}`}</M> splits into the disjoint pieces <M>{String.raw`\{X \le a\}`}</M> and{" "}
            <M>{String.raw`\{a < X \le b\}`}</M>, which gives <M>{String.raw`P(a < X \le b) = F(b) - F(a)`}</M>.
          </p>
          <p>
            <strong>The switching rule.</strong> For <M>u</M> strictly between 0 and 1,
          </p>
          <MathBlock>{String.raw`Q(u) \le x \iff u \le F(x).`}</MathBlock>
          <p>
            If <M>{String.raw`u \le F(x)`}</M>, then <M>x</M> is one of the values whose CDF reaches <M>u</M>, so the
            smallest of them, <M>{String.raw`Q(u)`}</M>, is at most <M>x</M>. Conversely, the values with{" "}
            <M>{String.raw`F \ge u`}</M> form a stretch running to the right that includes its left end, because <M>F</M>{" "}
            is continuous from the right; so <M>{String.raw`F(Q(u)) \ge u`}</M>, and if <M>{String.raw`Q(u) \le x`}</M>{" "}
            then <M>{String.raw`F(x) \ge F(Q(u)) \ge u`}</M>.
          </p>
          <p>
            <strong>Uniform in, anything out.</strong> If <M>U</M> is uniform on <M>{String.raw`(0, 1)`}</M>, the switching
            rule gives <M>{String.raw`P(Q(U) \le x) = P(U \le F(x)) = F(x)`}</M>, so <M>{String.raw`Q(U)`}</M> has CDF{" "}
            <M>F</M>, whatever <M>F</M> is, staircase or curve.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Anything in, uniform out, when F is continuous.</strong> Negating the switching rule,{" "}
            <M>{String.raw`F(X) < u \iff X < Q(u)`}</M>. A continuous <M>F</M> has no jumps, so it does not skip over{" "}
            <M>u</M>: <M>{String.raw`F(Q(u)) = u`}</M>, and <M>{String.raw`P(X = Q(u)) = 0`}</M>. Hence{" "}
            <M>{String.raw`P(F(X) < u) = P(X < Q(u)) = F(Q(u)) = u`}</M>, which is the CDF of a uniform variable. For a
            staircase this fails in one direction only: <M>{String.raw`P(F(X) \le u) \le u`}</M>, with equality just at
            the heights of the steps. That is the precise form of &ldquo;discrete tests cannot hit their level, and err
            on the cautious side&rdquo;.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Every probability in the rest of the track is a CDF reading and every cutoff a quantile; what changes is
            which CDF. The <Link href="/learn/statistical-inference/the-standard-normal" style={link}>next page</Link> is about the one that does most of the work: the standard normal, its CDF{" "}
            <M>{String.raw`\Phi`}</M>, and the z-score that turns any approximately normal statistic, a test score
            included, into a reading of <M>{String.raw`\Phi`}</M>.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Every score is a sample", href: "/learn/statistical-inference" },
            { label: "Describing a sample", href: "/learn/statistical-inference/describing-a-sample" },
            { label: "Random variables", href: "/learn/math-foundations/random-variables" },
            { label: "Distributions", href: "/learn/math-foundations/distributions" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "ROC, AUC and PR curves", href: "/learn/evaluation/roc-auc-and-pr-curves" },
            { label: "Cost-sensitive thresholds", href: "/learn/evaluation/cost-sensitive-thresholds" },
            { label: "Calibration", href: "/learn/evaluation/calibration" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/estimators-and-bias", label: "Estimators, bias and the n − 1" }}
          next={{ href: "/learn/statistical-inference/the-standard-normal", label: "The standard normal and z-scores" }}
        />
      </div>
    </article>
  );
}

const codeScore = `from math import lgamma, exp

# K, the number right on a test set of 500, is a random variable. Draw 10,000 test sets to see it.
rng = np.random.default_rng(6)
K = np.array([right[rng.choice(N, 500, replace=False)].sum() for _ in range(10_000)])

# Or count exactly: k right means k of the world's right cases and 500 - k of its wrong ones,
# out of all the ways to choose 500 cases. (Logs keep the enormous counts manageable.)
def log_choose(n, k):
    return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1)

n_right = int(right.sum())
pmf = np.array([exp(log_choose(n_right, k) + log_choose(N - n_right, 500 - k) - log_choose(N, 500))
                for k in range(501)])
F = np.cumsum(pmf)                                  # F(k) = P(K <= k)

print("   k   share of the 10,000 with K <= k   exact F(k)")
for k in (400, 405, 408, 410, 412, 415, 420, 425, 430):
    print(f"{k:>4}   {np.mean(K <= k):>31.4f}   {F[k]:>10.4f}")
print()
q = int(np.argmax(F >= 0.05))                       # the smallest k with F(k) >= 0.05
print(f"your test set scored 412: F(412) = {F[412]:.4f}")
print(f"the 5% quantile: Q(0.05) = {q}, where F jumps from {F[q - 1]:.4f} to {F[q]:.4f}")`;

const codeScoreLib = `from scipy import stats

rng = np.random.default_rng(6)
K = np.array([right[rng.choice(N, 500, replace=False)].sum() for _ in range(10_000)])

# scipy's name for "k right among 500 drawn from N cases, of which right.sum() are right"
dist = stats.hypergeom(N, int(right.sum()), 500)

print("   k   share of the 10,000 with K <= k   exact F(k)")
for k in (400, 405, 408, 410, 412, 415, 420, 425, 430):
    print(f"{k:>4}   {np.mean(K <= k):>31.4f}   {dist.cdf(k):>10.4f}")
print()
q = int(dist.ppf(0.05))                             # ppf, "percent point function": scipy's Q
print(f"your test set scored 412: F(412) = {dist.cdf(412):.4f}")
print(f"the 5% quantile: Q(0.05) = {q}, where F jumps from {dist.cdf(q - 1):.4f} to {dist.cdf(q):.4f}")`;

const outScore = `   k   share of the 10,000 with K <= k   exact F(k)
 400                            0.0063       0.0060
 405                            0.0269       0.0267
 408                            0.0621       0.0573
 410                            0.0920       0.0900
 412                            0.1372       0.1352
 415                            0.2278       0.2292
 420                            0.4478       0.4472
 425                            0.6894       0.6867
 430                            0.8717       0.8680

your test set scored 412: F(412) = 0.1352
the 5% quantile: Q(0.05) = 408, where F jumps from 0.0450 to 0.0573`;

const codeLoss = `loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])   # one per case in the world
xs = np.sort(loss)

def F(x):                                   # the share of the world at or below x
    return np.searchsorted(xs, x, side="right") / N

def Q(u):                                   # the smallest x with F(x) >= u: the case at rank ceil(u N)
    return xs[int(np.ceil(u * N)) - 1]

print(f"F(0.5) = {F(0.5):.4f}   F(1) = {F(1):.4f}   F(2) = {F(2):.4f}")
print(f"P(0.5 < loss <= 2) = F(2) - F(0.5) = {F(2) - F(0.5):.4f};   P(loss > 1) = 1 - F(1) = {1 - F(1):.4f}")
print(f"Q(0.5) = {Q(0.5):.4f}   Q(0.9) = {Q(0.9):.4f}   Q(0.99) = {Q(0.99):.4f}   largest {xs[-1]:.4f}")
print(f"the mean, {loss.mean():.4f}, sits at F = {F(loss.mean()):.4f}")
print(f"F(ln 2) = {F(np.log(2)):.5f}, and the model's accuracy is {right.mean():.5f}")`;

const codeLossLib = `loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])

def F(x):
    return np.mean(loss <= x)

q50, q90, q99 = np.quantile(loss, [0.5, 0.9, 0.99], method="inverted_cdf")
print(f"F(0.5) = {F(0.5):.4f}   F(1) = {F(1):.4f}   F(2) = {F(2):.4f}")
print(f"P(0.5 < loss <= 2) = F(2) - F(0.5) = {F(2) - F(0.5):.4f};   P(loss > 1) = 1 - F(1) = {1 - F(1):.4f}")
print(f"Q(0.5) = {q50:.4f}   Q(0.9) = {q90:.4f}   Q(0.99) = {q99:.4f}   largest {loss.max():.4f}")
print(f"the mean, {loss.mean():.4f}, sits at F = {F(loss.mean()):.4f}")
print(f"F(ln 2) = {F(np.log(2)):.5f}, and the model's accuracy is {right.mean():.5f}")`;

const outLoss = `F(0.5) = 0.7753   F(1) = 0.9010   F(2) = 0.9659
P(0.5 < loss <= 2) = F(2) - F(0.5) = 0.1906;   P(loss > 1) = 1 - F(1) = 0.0990
Q(0.5) = 0.1794   Q(0.9) = 0.9913   Q(0.99) = 3.3177   largest 11.9540
the mean, 0.4033, sits at F = 0.7232
F(ln 2) = 0.84293, and the model's accuracy is 0.84293`;

const codePit = `loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
xs = np.sort(loss)

# 1. Push your 500 test cases' losses through the world's CDF. The results spread evenly over 0 to 1.
u = np.searchsorted(xs, loss[test], side="right") / N
print("F(loss) for your 500 cases, counted in ten bins of width 0.1:")
print(np.histogram(u, bins=10, range=(0, 1))[0])
print()

# 2. Run it backwards: uniform numbers through Q come out with the world's distribution of losses.
rng = np.random.default_rng(7)
fake = xs[(rng.random(100_000) * N).astype(int)]   # Q(u): the case at rank u N in sorted order
for name, v in (("100,000 uniforms through Q", fake), ("the world itself", loss)):
    q50, q90, q99 = np.quantile(v, [0.5, 0.9, 0.99], method="inverted_cdf")
    print(f"{name:<28} median {q50:.4f}   Q(0.9) {q90:.4f}   Q(0.99) {q99:.4f}   mean {v.mean():.4f}")`;

const outPit = `F(loss) for your 500 cases, counted in ten bins of width 0.1:
[56 39 35 43 48 54 59 50 73 43]

100,000 uniforms through Q   median 0.1802   Q(0.9) 0.9957   Q(0.99) 3.2696   mean 0.4029
the world itself             median 0.1794   Q(0.9) 0.9913   Q(0.99) 3.3177   mean 0.4033`;

const codeRoc = `from sklearn.metrics import roc_curve

score = model.predict_proba(X_world)[:, 1]
neg, pos = score[y_world == 0], score[y_world == 1]

# Flag at most 5% of negatives: the threshold is the negatives' 95th percentile.
t = np.quantile(neg, 0.95, method="inverted_cdf")
print(f"threshold Q_neg(0.95) = {t:.4f}")
print(f"false-positive rate 1 - F_neg(t) = {np.mean(neg > t):.4f}")
print(f"true-positive rate  1 - F_pos(t) = {np.mean(pos > t):.4f}")

fpr, tpr, thresholds = roc_curve(y_world, score)
i = np.searchsorted(fpr, 0.05, side="right") - 1    # the last point on the curve with FPR <= 0.05
print(f"scikit-learn's ROC curve there:  FPR {fpr[i]:.4f}, TPR {tpr[i]:.4f}")
print(f"at the default threshold 0.5:    FPR {np.mean(neg > 0.5):.4f}, TPR {np.mean(pos > 0.5):.4f}")`;

const outRoc = `threshold Q_neg(0.95) = 0.8673
false-positive rate 1 - F_neg(t) = 0.0500
true-positive rate  1 - F_pos(t) = 0.4209
scikit-learn's ROC curve there:  FPR 0.0500, TPR 0.4209
at the default threshold 0.5:    FPR 0.1813, TPR 0.8671`;
