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
import PValueLab from "@/components/labs/PValueLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { LOGIC_PROBLEMS } from "@/content/inference/logic";

const r = String.raw;
export const metadata = {
  title: "The logic of a test — Manifold",
  description:
    "A claim, a statistic, a tail and a level: the exact binomial test of a claimed accuracy, run on a world whose true accuracy is known. What α promises (a true claim is rejected at most 5% of the time, measured), what it does not (a claim 1.7 points too high escapes 84% of 500-case test sets), one side or two, what a p-value is not, and why every confidence interval is a family of tests. Four worked examples, then thirteen problems with complete solutions.",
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

export default function LogicOfATestPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>The logic of a test</>}
        intro={<>An interval says which accuracies fit your test set. A test asks a narrower question: does one claimed
          accuracy fit? A report says the model is 86% accurate, and your 500 cases say 0.824. This page builds the
          procedure that decides, measures how often it is wrong in each direction on a world where the truth is known,
          and shows that the intervals of the last chapter were tests all along.</>}
      />

      <div className="lesson">
        <h2>A claim, a statistic and a tail</h2>
        <p>
          Suppose a report claims the model is 86% accurate. The world knows the claim is false: the truth is 0.84293.
          A test sees only your 500 cases, of which the model gets 412 right. If the claim were true, the count of right
          answers would follow a binomial distribution with <M>{String.raw`n = 500`}</M> and <M>{String.raw`p = 0.86`}</M>:
          430 on average, with a standard deviation of <M>{String.raw`\sqrt{500 \times 0.86 \times 0.14} = 7.76`}</M>.
          Your 412 is 18 below that, about 2.3 standard deviations. How often would a model that really is 86% accurate
          score 412 or fewer? That chance is the p-value, and it is the binomial CDF read at 412, as{" "}
          <Link href="/learn/statistical-inference/the-cdf" style={link}>the CDF page</Link> promised.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            A <strong>test</strong> of a claim about an accuracy <M>p</M> has four parts, all fixed before the data are
            seen:
          </p>
          <ol style={{ lineHeight: 1.7, marginTop: 0 }}>
            <li>
              The <strong>null hypothesis</strong> <M>{String.raw`H_0\colon p = p_0`}</M>, the claim, and an{" "}
              <strong>alternative</strong>: <M>{String.raw`p \ne p_0`}</M> (two-sided), or <M>{String.raw`p < p_0`}</M>{" "}
              or <M>{String.raw`p > p_0`}</M> (one-sided).
            </li>
            <li>
              A <strong>statistic</strong> whose distribution is known if <M>{String.raw`H_0`}</M> is true: here the
              count <M>K</M>, which is <M>{String.raw`\text{Binomial}(n, p_0)`}</M>.
            </li>
            <li>
              The <strong>p-value</strong>: the chance, if <M>{String.raw`H_0`}</M> were true, of a statistic at least
              as extreme as the one observed, in the direction of the alternative.
            </li>
            <li>
              A <strong>level</strong> <M>{String.raw`\alpha`}</M>: reject <M>{String.raw`H_0`}</M> when{" "}
              <M>{String.raw`p \le \alpha`}</M>. Rejecting a true claim is a <strong>type I error</strong>, and its
              chance is at most <M>{String.raw`\alpha`}</M>. Failing to reject a false claim is a{" "}
              <strong>type II error</strong>; its chance <M>{String.raw`\beta`}</M> depends on how false the claim is and
              on <M>n</M>, and <M>{String.raw`1 - \beta`}</M> is the test&rsquo;s <strong>power</strong>.
            </li>
          </ol>
          <p>For a count <M>k</M> out of <M>n</M>, the exact p-values are</p>
          <MathBlock>{String.raw`\begin{gathered} P_{p_0}(K \le k) = \sum_{j=0}^{k}\binom{n}{j}p_0^{\,j}(1-p_0)^{n-j} \ \ \text{(below)}, \\ P_{p_0}(K \ge k) = \sum_{j=k}^{n}\binom{n}{j}p_0^{\,j}(1-p_0)^{n-j} \ \ \text{(above)}, \\ p_{\text{two}} = \min\bigl\{1,\ 2\min\bigl(P_{p_0}(K \le k),\ P_{p_0}(K \ge k)\bigr)\bigr\}. \end{gathered}`}</MathBlock>
        </div>

        <p>
          The cell runs this test on your test set against six claims, the false 0.86 among them and the true 0.84293.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTest} withLibrary={codeTestLib} />
        <CodeOutput label="output · both tabs print this">{outTest}</CodeOutput>

        <p>
          The claim 0.86 is rejected: a model that really were 86% accurate would score 412 or fewer only 1.4% of the
          time, and the two-sided p-value is 0.0279. The claim 0.85 is false too, and it survives with 0.1220. That is not
          an arithmetic slip. An 85% model scores 412 of 500 or lower about one time in sixteen, so your test set cannot
          tell it from the truth. A test can say that the data would be surprising under a claim; it never says that a
          claim is true. The true value itself gets 0.2716.
        </p>
        <p>
          Its lower tail, 0.1358, differs from the 0.1352 that the CDF page found in the fourth decimal. That page drew
          your 500 cases from the world&rsquo;s 100,000 without replacement; a test treats them as independent cases
          from an endless population, which is what the binomial describes, and on 500 cases out of 100,000 the
          difference is that small.
        </p>

        <h2>What α promises</h2>
        <p>
          The level is chosen before the data, and the rule is to reject when <M>{String.raw`p \le \alpha`}</M>. If the
          claim is true, how often does the rule reject it? Real data cannot answer that, because no one knows which
          claims are true. The world can: 0.84293 is true. The cell draws 10,000 fresh test sets of 500 cases from the
          world and tests the true value on each, then does the same for the false claim 0.86. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Every one of the 10,000 test sets is testing a true claim. How do the 10,000 two-sided p-values spread
            out?</>}
          options={["Mostly above 0.9, since the claim is true", "Roughly evenly between 0 and 1", "Mostly near 0.5", "Mostly below 0.05"]}
          nudge="Locked in. The first row of the cell's output answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeAlpha} />
        <CodeOutput>{outAlpha}</CodeOutput>

        <p>
          When the claim is true, the p-values spread across the whole range, 7% to 15% in each tenth, and 4.3% of them
          fall at or below 0.05. A true claim does not produce p-values near 1. It produces p-values that are equally
          likely to be anywhere, and that is exactly what makes <M>{String.raw`\alpha`}</M> a guarantee: with a
          continuous statistic the chance of <M>{String.raw`p \le \alpha`}</M> would be exactly{" "}
          <M>{String.raw`\alpha`}</M> (the proof below shows why). The count moves in steps, which makes the exact test a
          little cautious: 4.3% rather than 5%, and 0.8% rather than 1%. The steps also make the tenths uneven,
          and the last is the fullest: the single most likely count, 422, gets a p-value of exactly 1 once the doubled
          tail is capped, and that count alone turns up 4.9% of the time.
        </p>
        <p>
          A p-value of 0.03 or less from a true claim is therefore not a strange event: here it turns up 2.3% of the
          time, and with a continuous statistic it would turn up 3% of the time. When the claim is 0.86, the p-values
          pile up towards 0, with 28% in the first tenth, but only 17% reach 0.05.
        </p>

        <h2>One side or two</h2>
        <p>
          The worry about a claimed 86% is that the model is worse, so a one-sided test is natural: put all of{" "}
          <M>{String.raw`\alpha`}</M> in the lower tail and use <M>{String.raw`P(K \le k)`}</M>, which is 0.0139 for your
          test set. A two-sided test asks about both directions and doubles the smaller tail. Either is sound, provided the
          side is chosen from the question before the data arrive. The cell&rsquo;s last row for each claim shows the
          habit that is not: work out both tails and report the smaller. On a true claim it rejects 8.7% of test sets at a
          nominal 0.05. It is a two-sided test at 0.10 under a false label.
        </p>

        <h2>The error α does not control</h2>
        <p>
          <M>{String.raw`\alpha`}</M> bounds one error only. How often a false claim escapes depends on how false it is
          and on how many cases there are. Because every count&rsquo;s chance is known, the rejection rates can be
          computed exactly rather than simulated:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeRates} />
        <CodeOutput>{outRates}</CodeOutput>

        <p>
          The first column is the true claim: rejected at most 5% of the time at every size, and only 0.8% on 20 cases,
          where the count&rsquo;s steps are coarse. The other columns are the power. A claim 1.7 points too high, 0.86, is
          rejected by 16% of 500-case test sets. Your test set rejected it, but your test set scored 1.2 standard errors
          below the truth, and most test sets would not have. It takes 2,000 cases to catch it more often than not and
          5,000 to catch it 92% of the time. A claim 5.7 points too high, 0.90, escapes 92% of 20-case test sets. On 20
          cases, &ldquo;not rejected&rdquo; is what nearly every claim from 0.8 to 0.9 gets, true or false. Choosing{" "}
          <M>n</M> so that a gap worth finding is found is the subject of{" "}
          <Link href="/learn/statistical-inference/power-and-sample-size" style={link}>the power page</Link> in this
          chapter.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start at 500 cases with the claim at 0.86, two-sided. The top panel is the count&rsquo;s distribution
            if the claim were true, with your count&rsquo;s tail in mint green; the bottom panel is the p-value for every
            claim at once. Slide the claim from 0.80 to 0.90 and watch the dot ride the curve. Jump to the truth and read
            the last tile. Then switch to 20 cases and drag the count to find the scores that would reject 0.86.</>}
          insight={<>On 500 cases the claim 0.86 gets p = 0.0279, and the curve crosses 0.05 at 0.7877 and 0.8564, the
            Clopper&ndash;Pearson interval of the last page. Only 16.5% of fresh test sets would reject it. Your first 50
            cases score 46, which rejects 0.80 (p = 0.037); your first 100 score 83, which rejects 0.90 (p = 0.041).
            Both claims are false, and different slices of one test set catch different ones.</>}
        >
          <PValueLab />
        </LabFrame>

        <h2>What a p-value is not</h2>
        <p>Each of these misreadings is common, and the numbers above rule each one out:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Not the chance that the claim is true.</strong> A p-value is computed by assuming the claim; it is
            the chance of data this extreme given the claim, not the chance of the claim given the data. Among rejections
            at 0.05, the share that are false alarms depends on how many of the claims you test are true. Worked example
            4 gets 36% from a plausible mix.
          </li>
          <li>
            <strong>Not the size of the gap.</strong> It mixes the gap with <M>n</M>. A claim 0.7 points off is rejected
            by 28% of 5,000-case test sets, while one 5.7 points off escapes 92% of 20-case sets. Report the estimate and
            its interval beside any p-value.
          </li>
          <li>
            <strong>A large p-value is not evidence for the claim.</strong> The false claim 0.85 got 0.1220 on your test
            set. &ldquo;Not rejected&rdquo; means the data could not tell, and on few cases that is nearly always.
          </li>
          <li>
            <strong>Not the false-alarm rate of this rejection.</strong> <M>{String.raw`\alpha`}</M> belongs to the rule,
            fixed in advance and counted over many test sets. A p-value of 0.03 does not mean a 3% chance that this
            particular rejection is wrong.
          </li>
          <li>
            <strong>Not valid after a search.</strong> Testing again on fresh data until something rejects, or picking
            the side after looking, raises the false-alarm rate past <M>{String.raw`\alpha`}</M>: to 8.7% above, and to
            22.6% with five tries (problem 12).
          </li>
        </ul>

        <h2>Every interval is a family of tests</h2>
        <p>
          Run the test at every possible claim and keep the claims it does not reject. What is left is an interval, and
          the intervals of the last chapter are all of this form. The cell finds the edges by bisection, the claims at
          which the p-value crosses 0.05, for the exact test and for the score test, the one that judges{" "}
          <M>{String.raw`\hat p - p_0`}</M> against the standard error at the claim,{" "}
          <M>{String.raw`\sqrt{p_0(1-p_0)/n}`}</M>.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeDual} withLibrary={codeDualLib} />
        <CodeOutput label="output · both tabs print this">{outDual}</CodeOutput>

        <p>
          These are the <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>last page&rsquo;s</Link>{" "}
          Clopper&ndash;Pearson and Wilson intervals, to the fourth decimal: Clopper&ndash;Pearson is the exact test
          inverted, and Wilson&rsquo;s is the score test inverted. The t-interval is the t-test inverted (problem 9). The
          duality turns two facts into one. On 500 cases the Clopper&ndash;Pearson interval covers the truth 95.76% of the
          time, which is what the saw-tooth showed at 0.84293, and the exact test rejects the true value on 4.24% of
          500-case test sets, the table above: one event and its complement. In practice the interval is the better
          report. A claim is rejected at 0.05 exactly when it lies outside the 95% interval, so the interval carries every
          test at once, and it also shows how far off a claim could be, which a p-value hides.
        </p>

        <Callout color={MINT} title="Fisher's p and Neyman's α">
          <p style={{ marginBottom: 0 }}>
            The procedure on this page joins two ideas that began as rivals. Ronald Fisher, in his 1925 book{" "}
            <em>Statistical Methods for Research Workers</em>, treated the p-value as a graded measure of evidence against
            a hypothesis and suggested one in twenty as a convenient point at which to take notice. Jerzy Neyman and Egon
            Pearson, in 1933, recast testing as a decision rule with two error rates fixed in advance, which gave{" "}
            <M>{String.raw`\alpha`}</M>, <M>{String.raw`\beta`}</M> and power. The two camps argued for decades, and
            textbooks quietly merged them into today&rsquo;s hybrid: compute Fisher&rsquo;s p, compare it with
            Neyman&rsquo;s <M>{String.raw`\alpha`}</M>. In 2016 the American Statistical Association published a statement
            on p-values whose principles include that a p-value does not measure the probability that a hypothesis is
            true, nor the size of an effect.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.0159"
          title="A claim of 95% on twenty cases"
          technique="for a far tail with many terms, sum the few terms of its complement"
          given={<>A vendor says their model is 95% accurate. On 20 of your cases it gets 16 right. Test the claim against
            the alternative that the accuracy is lower: find the exact one-sided p-value. Is the claim rejected at
            0.05?</>}
          read={<>If the claim is true, the count is Binomial(20, 0.95). The question is how often a model that really is
            95% accurate would score 16 or fewer.</>}
          plan={<><M>{String.raw`P(K \le 16)`}</M> has seventeen terms; its complement, <M>{String.raw`P(K \ge 17)`}</M>,
            has four. Compute those and subtract.</>}
          steps={[
            { do: <>Suppose the claim is true. Then the number of right answers is binomial, with 20 tries and chance 0.95. How likely are 16 or fewer?</> },
            { do: <>The opposite, 17 or more, has only four terms.</>, math: r`\begin{aligned}P(20) &= 0.95^{20} = 0.35849\\ P(19) &= 20 \cdot 0.95^{19} \cdot 0.05 = 0.37735\\ P(18) &= 190 \cdot 0.95^{18} \cdot 0.05^2 = 0.18868\\ P(17) &= 1140 \cdot 0.95^{17} \cdot 0.05^3 = 0.05958\end{aligned}` },
            { do: <>Add them.</>, math: r`0.35849 + 0.37735 + 0.18868 + 0.05958 = 0.98410` },
            { do: <>Take that away from 1.</>, math: r`p = 1 - 0.98410 = 0.0159` },
            { do: <>That’s below 0.05.</>, why: <>The claim is rejected at 0.05. At 0.01 it wouldn’t be.</> },
          ]}
          answer={<>p = 0.0159. The claim is rejected at 0.05, though not at 0.01.</>}
          check={<>Set the lab to 20 cases, the count to 16, the claim to 0.950 and the test to one-sided below: it shows
            the same tail.</>}
          trap={<>Using the normal approximation:{" "}
            <M>{String.raw`z = (16 - 19)/\sqrt{20 \times 0.95 \times 0.05} = -3.08`}</M> gives a p-value of 0.001, ten
            times too small. Near an edge the count is lopsided, which is why the last page&rsquo;s plug-in interval
            failed there too.</>}
        />

        <Worked
          n={2}
          verify="0.0432, 0.6296"
          title="A rule's two error rates"
          technique="a rule fixed in advance has both error rates fixed too: one tail under the claim, one under the truth"
          given={<>A team will reject the claim &ldquo;accuracy 0.9&rdquo; whenever 20 test cases show 15 or fewer right.
            How often does the rule reject the claim when it is true? If the true accuracy is 0.8, how often does the rule
            miss it?</>}
          read={<>Both error rates are binomial tails of the same cut-off: the type I error under the claim, the type II
            error under the truth.</>}
          plan={<>Type I is <M>{String.raw`P(K \le 15 \mid 0.9)`}</M>, type II at 0.8 is{" "}
            <M>{String.raw`P(K \ge 16 \mid 0.8)`}</M>. Each needs the five counts from 16 to 20.</>}
          parts={[
            {
              title: <>False alarms</>,
              steps: [
                { do: <>Suppose the claim is true: accuracy 0.9. The rule rejects at 15 or fewer. Work out the opposite, 16 to 20.</>, math: r`\begin{array}{c|ccccc} \text{right} & 16 & 17 & 18 & 19 & 20 \\ \hline \text{chance} & 0.0898 & 0.1901 & 0.2852 & 0.2702 & 0.1216 \end{array}` },
                { do: <>With all decimals they add up to 0.9568.</>, math: r`1 - 0.9568 = 0.0432` },
              ],
              so: <>4.32%</>,
            },
            {
              title: <>Misses</>,
              steps: [
                { do: <>Now the true accuracy is 0.8. The rule misses that if it does <em>not</em> reject, so at 16 or more.</>, math: r`\begin{array}{c|ccccc} \text{right} & 16 & 17 & 18 & 19 & 20 \\ \hline \text{chance} & 0.2182 & 0.2054 & 0.1369 & 0.0576 & 0.0115 \end{array}` },
                { do: <>Add them up.</>, math: r`0.2182 + 0.2054 + 0.1369 + 0.0576 + 0.0115 = 0.6296` },
              ],
              so: <>62.96%. More often than not, the rule lets a worse model pass.</>,
            },
          ]}
          answer={<>False alarms 4.32% of the time; misses 62.96% of the time. A model 10 points worse than claimed passes
            this rule more often than not.</>}
          check={<>This rule is the exact one-sided test at 0.05: <M>{String.raw`P(K \le 15 \mid 0.9) = 0.0432`}</M> is
            under 0.05, while <M>{String.raw`P(K \le 16 \mid 0.9) = 0.1330`}</M> is over.</>}
          trap={<>Reading <M>{String.raw`1 - \alpha`}</M> as the chance of catching a false claim.{" "}
            <M>{String.raw`\alpha`}</M> controls only the false alarms. The misses depend on how false the claim is and on{" "}
            <M>n</M>, and here they are 63%.</>}
        />

        <Worked
          n={3}
          verify="-2.320, 0.0203, -1.628, 0.1035"
          title="Two claims, one interval"
          technique="a claim is rejected at α exactly when it lies outside the matching 1 − α interval"
          given={<>Your 500 cases score 412. Test the claims 0.86 and 0.85 with the score statistic{" "}
            <M>{String.raw`z = (\hat p - p_0)/\sqrt{p_0(1-p_0)/n}`}</M>, two-sided at 0.05, and compare with Wilson&rsquo;s
            interval, 0.7882 to 0.8549.</>}
          read={<>The score statistic is the one Wilson&rsquo;s interval was built from: the standard error at the claim,
            not at <M>{String.raw`\hat p`}</M>. If the duality holds, the claim outside the interval is rejected and the
            one inside is not.</>}
          plan={<>Compute <M>z</M> for each claim and the two-sided p-value <M>{String.raw`2\Phi(-|z|)`}</M>.</>}
          parts={[
            {
              title: <>The claim 0.86</>,
              steps: [
                { do: <>The observed accuracy is <M>{r`\tfrac{412}{500} = 0.824`}</M>.</> },
                { do: <>The standard error comes from the claim, not from the data.</>, math: r`\sqrt{\frac{0.86 \cdot 0.14}{500}} = 0.015518` },
                { do: <>How many of them is 0.824 away from the claim?</>, math: r`z = \frac{0.824 - 0.86}{0.015518} = \frac{-0.036}{0.015518} = -2.320` },
                { do: <>Look up both tails.</>, math: r`p = 2\,\Phi(-2.320) = 0.0203` },
              ],
              so: <>Rejected. And 0.86 lies outside Wilson’s interval.</>,
            },
            {
              title: <>The claim 0.85</>,
              steps: [
                { do: <>The same with 0.85.</>, math: r`\sqrt{\frac{0.85 \cdot 0.15}{500}} = 0.015969, \qquad z = \frac{-0.026}{0.015969} = -1.628` },
                { do: <>Both tails:</>, math: r`p = 2\,\Phi(-1.628) = 0.1035` },
              ],
              so: <>Not rejected. And 0.85 lies inside Wilson’s interval.</>,
            },
          ]}
          answer={<>0.86 is rejected (z = &minus;2.320, p = 0.0203); 0.85 is not (z = &minus;1.628, p = 0.1035). As the
            duality says, 0.86 lies outside Wilson&rsquo;s interval and 0.85 inside.</>}
          check={<>The exact test gave 0.0279 and 0.1220 for the same claims in the first cell. The normal approximation is
            close, and the conclusions agree.</>}
          trap={<>Using <M>{String.raw`\hat p`}</M>&rsquo;s standard error, <M>{String.raw`\sqrt{0.824 \times 0.176/500} = 0.0170`}</M>,
            instead of the claim&rsquo;s. That gives <M>{String.raw`z = -2.11`}</M> for 0.86, and a test that inverts to
            the plug-in interval rather than to Wilson&rsquo;s.</>}
        />

        <Worked
          n={4}
          verify="0.0588, 0.36"
          title="What a rejection is worth"
          technique="α is P(reject | claim true); to get P(claim true | reject), count every outcome and divide"
          given={<>A team tests 100 claims a year at <M>{String.raw`\alpha = 0.05`}</M>. Half of the claims are true, and
            when a claim is false its test has power 0.8. What share of the team&rsquo;s rejections are false alarms? What
            if 90 of the 100 claims are true?</>}
          read={<><M>{String.raw`\alpha`}</M> is the false-alarm rate among true claims. The question runs the other way:
            among rejections, how many came from true claims? That depends on how many claims are true.</>}
          plan={<>Count the expected rejections from each group, then divide.</>}
          parts={[
            {
              title: <>Half of the claims are true</>,
              steps: [
                { do: <>Take the 100 claims. 50 are true, and 5% of these get rejected by mistake.</>, math: r`50 \cdot 0.05 = 2.5` },
                { do: <>50 are false, and 80% of these get rejected, as they should.</>, math: r`50 \cdot 0.8 = 40` },
                { do: <>Which part of all the rejections is a mistake?</>, math: r`\frac{2.5}{2.5 + 40} = \frac{2.5}{42.5} = 0.0588` },
              ],
              so: <>5.88%</>,
            },
            {
              title: <>90 of 100 are true</>,
              steps: [
                { do: <>Now more true claims can be rejected by mistake, and there are fewer false ones to catch.</>, math: r`90 \cdot 0.05 = 4.5, \qquad 10 \cdot 0.8 = 8` },
                { do: <>The share again:</>, math: r`\frac{4.5}{4.5 + 8} = \frac{4.5}{12.5} = 0.36` },
              ],
              so: <>36%, with the same test and the same <M>{r`\alpha`}</M></>,
            },
          ]}
          answer={<>5.88% of rejections are false alarms when half the claims are true, and 36% when nine in ten are.</>}
          check={<>If every claim were true, every rejection would be a false alarm, whatever{" "}
            <M>{String.raw`\alpha`}</M> is. <M>{String.raw`\alpha`}</M> stays fixed while the share moves.</>}
          trap={<>Reading a rejection at 0.05 as &ldquo;at most a 5% chance the claim is true&rdquo;. That chance is the
            share computed here, and it was 36% in the second case.</>}
        />

        <Practice
          problems={LOGIC_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Unless a problem says otherwise, the exact p-values are the binomial tails of
            the statement above, two-sided means double the smaller tail, and a claim is rejected when{" "}
            <M>{String.raw`p \le \alpha`}</M>. The third band has progressive hints: take the first early and the second
            late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>A p-value is a function of the count.</strong> List the counts with their p-values, and the chance of{" "}
            <M>{String.raw`p \le u`}</M> is a sum of a few binomial terms, at most <M>u</M> and usually less.
          </li>
          <li>
            <strong>Inverting a test gives a bound.</strong> The claims a one-sided test does not reject form a one-sided
            interval, found by solving for the claim at which the statistic sits on its critical value.
          </li>
          <li>
            <strong>Under a true claim, p is uniform.</strong> So independent tries multiply the chances of not rejecting,
            and a procedure that retries until it rejects has a level far above the one each try uses.
          </li>
          <li>
            <strong>A z is a gap divided by a standard error.</strong> The number of cases moves it as much as the gap
            does, which is why a p-value cannot stand in for the size of a difference.
          </li>
        </ul>

        <Proof title="why a p-value is uniform when the claim is true, why a test on a count rejects at most α, and why inverting a test gives an interval with the matching coverage">
          <p>
            <strong>Continuous statistics.</strong> Let <M>T</M> have a continuous CDF <M>F</M> when the claim is true,
            and let the one-sided p-value be <M>{String.raw`1 - F(T)`}</M>. Then <M>{String.raw`U = F(T)`}</M> is uniform
            on [0, 1], as the CDF page showed, so
          </p>
          <MathBlock>{String.raw`P(1 - U \le u) = P(U \ge 1 - u) = u.`}</MathBlock>
          <p>
            The two-sided p-value <M>{String.raw`2\min(U, 1 - U)`}</M> is at most <M>u</M> exactly when{" "}
            <M>{String.raw`U \le u/2`}</M> or <M>{String.raw`U \ge 1 - u/2`}</M>, which again has chance <M>u</M>. So the
            rule &ldquo;reject when <M>{String.raw`p \le \alpha`}</M>&rdquo; rejects a true claim with chance exactly{" "}
            <M>{String.raw`\alpha`}</M>.
          </p>
          <p>
            <strong>Counts.</strong> The lower p-value is <M>{String.raw`G(K) = P(K' \le K)`}</M>, where <M>G</M> is the
            CDF of the count under the claim. <M>G</M> increases, so if <M>{String.raw`k^*`}</M> is the largest count with{" "}
            <M>{String.raw`G(k^*) \le u`}</M>, then <M>{String.raw`G(K) \le u`}</M> exactly when{" "}
            <M>{String.raw`K \le k^*`}</M>, and that has chance <M>{String.raw`G(k^*) \le u`}</M>. The upper p-value works
            the same way, and the two-sided p-value is at most <M>u</M> only if one tail is at most <M>u/2</M>, which has
            chance at most <M>{String.raw`u/2 + u/2 = u`}</M>. Equality needs a count whose tail is exactly <M>u</M>, which
            is why the exact test usually rejects a little less often than <M>{String.raw`\alpha`}</M>.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Inversion.</strong> For each claim <M>{String.raw`p_0`}</M>, let <M>{String.raw`A(p_0)`}</M> be the
            counts its level-<M>{String.raw`\alpha`}</M> test does not reject, so{" "}
            <M>{String.raw`P_{p_0}(K \in A(p_0)) \ge 1 - \alpha`}</M>. Define{" "}
            <M>{String.raw`C(k) = \{p_0 : k \in A(p_0)\}`}</M>, the claims a count of <M>k</M> leaves standing. For the
            true <M>p</M>, <M>{String.raw`p \in C(K)`}</M> exactly when <M>{String.raw`K \in A(p)`}</M>, so
          </p>
          <MathBlock>{String.raw`P_p\bigl(p \in C(K)\bigr) = P_p\bigl(K \in A(p)\bigr) \ge 1 - \alpha.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The set of claims not rejected is a <M>{String.raw`1 - \alpha`}</M> confidence set. Run backwards, any{" "}
            <M>{String.raw`1 - \alpha`}</M> interval gives a test (reject <M>{String.raw`p_0`}</M> when it falls outside)
            whose type I error is at most <M>{String.raw`\alpha`}</M>.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            The exact test needs every term of a binomial. The next page replaces the count by its normal approximation
            and gets <Link href="/learn/statistical-inference/z-tests" style={link}>the z-tests</Link>: one mean, one proportion, and the difference between two proportions, which is the A/B
            test. The same four parts, the same duality, and a formula short enough to do by hand.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The CDF and its inverse", href: "/learn/statistical-inference/the-cdf" },
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
            { label: "An interval for an accuracy", href: "/learn/statistical-inference/accuracy-intervals" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Hypothesis tests & p-values (linear regression)", href: "/learn/linear-regression/hypothesis-tests-and-p-values" },
            { label: "Statistical significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/accuracy-intervals", label: "An interval for an accuracy" }}
          next={{ href: "/learn/statistical-inference/z-tests", label: "z-tests" }}
        />
      </div>
    </article>
  );
}

const codeTest = `from math import lgamma, log, exp

def pmf(j, n, p):                        # the binomial chance of j right out of n
    return exp(lgamma(n + 1) - lgamma(j + 1) - lgamma(n - j + 1) + j * log(p) + (n - j) * log(1 - p))

def p_values(k, n, p0):                  # how surprising a count of k would be if the accuracy were p0
    below = sum(pmf(j, n, p0) for j in range(0, k + 1))        # P(K <= k)
    above = sum(pmf(j, n, p0) for j in range(k, n + 1))        # P(K >= k)
    return below, above, min(1.0, 2 * min(below, above))

k, n = int(right[test].sum()), test.size
print(f"your test set: {k} of {n} right; the world's accuracy is {right.mean():.5f}")
print("claim      P(K <= k)   P(K >= k)   two-sided p   at 0.05")
for p0 in (0.80, 0.82, right.mean(), 0.85, 0.86, 0.87):
    below, above, two = p_values(k, n, p0)
    print(f"{p0:<8.5f} {below:>11.4f} {above:>11.4f} {two:>13.4f}   {'rejected' if two <= 0.05 else 'not rejected'}")`;

const codeTestLib = `from scipy.stats import binom

k, n = int(right[test].sum()), test.size
print(f"your test set: {k} of {n} right; the world's accuracy is {right.mean():.5f}")
print("claim      P(K <= k)   P(K >= k)   two-sided p   at 0.05")
for p0 in (0.80, 0.82, right.mean(), 0.85, 0.86, 0.87):
    below, above = binom.cdf(k, n, p0), binom.sf(k - 1, n, p0)
    two = min(1.0, 2 * min(below, above))
    print(f"{p0:<8.5f} {below:>11.4f} {above:>11.4f} {two:>13.4f}   {'rejected' if two <= 0.05 else 'not rejected'}")`;

const outTest = `your test set: 412 of 500 right; the world's accuracy is 0.84293
claim      P(K <= k)   P(K >= k)   two-sided p   at 0.05
0.80000       0.9206      0.0979        0.1958   not rejected
0.82000       0.6101      0.4355        0.8709   not rejected
0.84293       0.1358      0.8885        0.2716   not rejected
0.85000       0.0610      0.9522        0.1220   not rejected
0.86000       0.0139      0.9898        0.0279   rejected
0.87000       0.0020      0.9987        0.0040   rejected`;

const codeAlpha = `from scipy.stats import binom

n = 500
rng = np.random.default_rng(11)
k = np.concatenate([right[rng.integers(0, N, (1000, n))].sum(axis=1) for _ in range(10)])   # 10,000 fresh test sets
for label, p0 in (("true", right.mean()), ("false, 1.7 points too high", 0.86)):
    below, above = binom.cdf(k, n, p0), binom.sf(k - 1, n, p0)
    p = np.minimum(1, 2 * np.minimum(below, above))                 # two-sided
    tenths = np.histogram(p, bins=10, range=(0, 1))[0] / k.size
    print(f"claim {p0:.5f} ({label}): share of p-values in each tenth from 0 to 1")
    print("  " + "  ".join(f"{s:.3f}" for s in tenths))
    print(f"  two-sided p <= 0.01: {np.mean(p <= 0.01):.4f}   p <= 0.05: {np.mean(p <= 0.05):.4f}")
    print(f"  one-sided, side fixed in advance (below), p <= 0.05: {np.mean(below <= 0.05):.4f}")
    print(f"  one-sided, side picked after looking,     p <= 0.05: {np.mean(np.minimum(below, above) <= 0.05):.4f}")`;

const outAlpha = `claim 0.84293 (true): share of p-values in each tenth from 0 to 1
  0.087  0.088  0.092  0.125  0.068  0.079  0.088  0.131  0.095  0.147
  two-sided p <= 0.01: 0.0081   p <= 0.05: 0.0432
  one-sided, side fixed in advance (below), p <= 0.05: 0.0479
  one-sided, side picked after looking,     p <= 0.05: 0.0866
claim 0.86000 (false, 1.7 points too high): share of p-values in each tenth from 0 to 1
  0.277  0.141  0.108  0.100  0.064  0.054  0.058  0.056  0.053  0.089
  two-sided p <= 0.01: 0.0609   p <= 0.05: 0.1712
  one-sided, side fixed in advance (below), p <= 0.05: 0.2752
  one-sided, side picked after looking,     p <= 0.05: 0.2772`;

const codeRates = `from scipy.stats import binom

p = right.mean()

def rejected(n, p0, alpha=0.05):         # the counts whose two-sided exact p-value is at most alpha
    j = np.arange(n + 1)
    pv = np.minimum(1, 2 * np.minimum(binom.cdf(j, n, p0), binom.sf(j - 1, n, p0)))
    return pv <= alpha

claims = (p, 0.85, 0.86, 0.87, 0.90)
print(f"chance that a fresh test set rejects each claim at 0.05; the truth is {p:.5f}")
print("     n" + "".join(f"{c:>10.5f}" for c in claims))
for n in (20, 50, 100, 500, 2000, 5000):
    chance = binom.pmf(np.arange(n + 1), n, p)       # how often a fresh test set shows each count
    print(f"{n:>6}" + "".join(f"{chance[rejected(n, c)].sum():>10.4f}" for c in claims))`;

const outRates = `chance that a fresh test set rejects each claim at 0.05; the truth is 0.84293
     n   0.84293   0.85000   0.86000   0.87000   0.90000
    20    0.0079    0.0277    0.0277    0.0277    0.0809
    50    0.0295    0.0295    0.0521    0.0853    0.2529
   100    0.0379    0.0432    0.0678    0.0998    0.4024
   500    0.0424    0.0657    0.1646    0.3996    0.9604
  2000    0.0492    0.1321    0.5618    0.9280    1.0000
  5000    0.0474    0.2774    0.9246    0.9997    1.0000`;

const codeDual = `from math import lgamma, log, exp, sqrt
from statistics import NormalDist

def pmf(j, n, p):
    return exp(lgamma(n + 1) - lgamma(j + 1) - lgamma(n - j + 1) + j * log(p) + (n - j) * log(1 - p))

def exact_p(k, n, p0):                   # the two-sided exact test of the first cell
    below = sum(pmf(j, n, p0) for j in range(0, k + 1))
    above = sum(pmf(j, n, p0) for j in range(k, n + 1))
    return min(1.0, 2 * min(below, above))

def score_p(k, n, p0):                   # the same question, judged by the standard error at the claim
    z = (k / n - p0) / sqrt(p0 * (1 - p0) / n)
    return 2 * NormalDist().cdf(-abs(z))

def edge(rule, k, n, kept, rejected):    # bisect for the claim where the p-value crosses 0.05
    for _ in range(50):
        mid = (kept + rejected) / 2
        if rule(k, n, mid) > 0.05:
            kept = mid
        else:
            rejected = mid
    return (kept + rejected) / 2

k, n = int(right[test].sum()), test.size
print(f"your test set: {k} of {n}; claims not rejected at 0.05, two-sided")
for name, rule in (("exact binomial test", exact_p), ("score test", score_p)):
    lo, hi = edge(rule, k, n, k / n, 1e-6), edge(rule, k, n, k / n, 1 - 1e-6)
    print(f"  {name:<20} {lo:.4f} to {hi:.4f}")`;

const codeDualLib = `from scipy.stats import binom, norm

k, n = int(right[test].sum()), test.size
claims = np.arange(1, 1_000_000) / 1_000_000            # every claim 0.000001, 0.000002, ..., 0.999999
exact = np.minimum(1, 2 * np.minimum(binom.cdf(k, n, claims), binom.sf(k - 1, n, claims)))
score = 2 * norm.sf(np.abs(k / n - claims) / np.sqrt(claims * (1 - claims) / n))
print(f"your test set: {k} of {n}; claims not rejected at 0.05, two-sided")
for name, p in (("exact binomial test", exact), ("score test", score)):
    kept = claims[p > 0.05]
    print(f"  {name:<20} {kept.min():.4f} to {kept.max():.4f}")`;

const outDual = `your test set: 412 of 500; claims not rejected at 0.05, two-sided
  exact binomial test  0.7877 to 0.8564
  score test           0.7882 to 0.8549`;
