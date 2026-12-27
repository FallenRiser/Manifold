import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import TestFinderLab from "@/components/labs/TestFinderLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { VERDICT_PROBLEMS } from "@/content/inference/verdict";
import finder from "@/data/inference/finder.json";

const r = String.raw;
export const metadata = {
  title: "Which test, and the checklist — Manifold",
  description:
    "A decision guide to every test in the track: what you are asking, what you have and what the score is lead to one of seventeen endings, each with its formula, its Python call, its answer on real data and how often its tempting neighbour goes wrong. Then one full report on two models, twenty candidates judged four ways on 1,000 labelled cases (choosing and testing on the same cases claims a false win 12% of the time), a twelve-line checklist, four worked examples, thirteen mixed problems with solutions and the track's closing quiz.",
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
const th: React.CSSProperties = {
  textAlign: "right", padding: "6px 0 6px 16px", color: "var(--muted)", fontWeight: 500,
  borderBottom: "1px solid var(--border-strong)", whiteSpace: "nowrap",
};
const td: React.CSSProperties = {
  textAlign: "right", padding: "5px 0 5px 16px", color: "var(--ink)", borderBottom: "1px solid var(--border)",
  fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
};
const list: React.CSSProperties = { lineHeight: 1.7, display: "flex", flexDirection: "column", gap: 8 };

const P = finder.project as unknown as Record<"400" | "10", Record<string, number[]>>;
const PLANS: [string, string][] = [
  ["same", "choose and test on all 1,000"],
  ["bon", "the same, corrected for twenty"],
  ["split", "choose on 500, test on the rest"],
  ["named", "name one first, test on all"],
];
const lead = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
const L = "/learn/statistical-inference";

export default function WhichTestPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Which test, and the checklist</>}
        intro={<>Nineteen pages have built a test or an interval for every common situation. In practice nobody hands you
          the situation with a label on it: you have two models, some scores and a question. This page is the way from
          the question to the test. It has a map of all of them, one complete report on two models, a measurement of what
          careful habits are worth on a whole project, and a checklist to keep.</>}
      />

      <div className="lesson">
        <h2>Three questions choose the test</h2>
        <p>
          The tests in this track differ in their formulas, but the choice between them never starts from a formula. It
          starts from three plain questions about the comparison.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>1. What do I want to say?</strong> How good one score is, whether it meets a target, which of two is
            better, whether the errors depend on a group, what to say about many results, or how many cases to label.
          </p>
          <p>
            <strong>2. What was drawn at random, and is it shared?</strong> Two models scored on the same cases call for a
            paired test, on different cases for an unpaired one. With only training rows, the folds share their rows and
            the test must allow for it.
          </p>
          <p>
            <strong>3. What kind of number is the score?</strong> Right or wrong, a number per case, or a score of the whole
            set such as F1 or AUC, which no single case has.
          </p>
          <p>
            Almost every answer is then the same object,
          </p>
          <MathBlock>{String.raw`\frac{\text{estimate} - \text{claim}}{\text{standard error}},`}</MathBlock>
          <p>
            and the three questions decide which standard error is the right one and which curve to compare the ratio with.
          </p>
        </div>

        <p>
          The second question is the one most often skipped, and it does the most damage. The same two columns of right
          and wrong answers give p = 0.018 when they are paired and p = 0.099 when they are not (
          <Link href={`${L}/two-models-one-test-set`} style={link}>two models, one test set</Link>). Nothing in the numbers
          themselves says which is right. You have to know how they were collected.
        </p>

        <h2>The map</h2>
        <LabFrame
          accent={MINT}
          tryThis={<>The map opens on the most common question in machine learning: two models, the same test cases, right or
            wrong. Change one answer at a time and watch the test change. For each ending, compare the two bars: the right
            tool, and the neighbour that is easy to reach for by mistake.</>}
          insight={<>The wrong neighbour fails in two directions. Sometimes it cries wolf: ten looks at an A/B test, a plain t
            on repeated folds, one slice in ten. Sometimes it goes blind: an unpaired test on shared cases finds the
            challenger&rsquo;s real lead 46% of the time where McNemar finds it 85%, and Welch&rsquo;s test on shared losses
            never finds a gap that the paired test finds 92% of the time.</>}
        >
          <TestFinderLab />
        </LabFrame>

        <p>
          Two things on the map are worth a second look. The exact test and the t-test under &ldquo;a set target&rdquo; fail
          through <em>timing</em>, not arithmetic: the formula is right and the claim or its side was chosen after the score
          was seen. And under &ldquo;which of two is better&rdquo; the last branch answers a different question from the
          first. McNemar&rsquo;s test compares two fitted models. The corrected t compares two recipes, over the training rows
          they might have had. On this track&rsquo;s world the fitted challenger leads by 1.36 points, while its recipe leads
          the model&rsquo;s by 0.22 on average.
        </p>

        <h2>One report, start to finish</h2>
        <p>
          Here is the map used on the pair that has followed us through the last chapters. The cell writes the report that
          the model and the challenger deserve on your 500 test cases: each score with an interval, the lead with a paired
          interval and test, the two true classes compared under a correction, and the smallest lead a test set of this size
          can be expected to see.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          Read it from the bottom. A test set of 500 finds a true lead of 4.3 points four times in five, and the world says
          the real lead is 1.36, so this test set was more likely to miss it than not. It did not miss it: the interval runs
          from +0.8 to +6.8 and McNemar&rsquo;s p is 0.018. The low end is the useful one. &ldquo;Better, by somewhere between
          one and seven points&rdquo; is what these cases support, and &ldquo;better by 3.8&rdquo; claims too much.
        </p>
        <p>
          The two accuracy intervals, 0.788 to 0.855 and 0.829 to 0.889, overlap, and that says nothing about the lead: they
          contain the luck of the test set twice, and the paired comparison cancels it. The class lines show where the
          lead comes from. The models split class 0 evenly and the challenger takes class 1, 26 cases to 8. That
          p-value, 0.0029, clears 0.025, the level each of two planned tests gets. Had the classes been picked out because
          they looked interesting, the count of tests would have to include everything else that was looked at.
        </p>

        <DecisionPoint
          accent={MINT}
          question={<>The challenger&rsquo;s lead is +3.8 points, interval +0.8 to +6.8, p = 0.018, on 500 cases. It costs a
            little more to run, and a gain under 2 points would not pay for it. What do you do?</>}
          options={[
            {
              label: "Ship it: the result is significant",
              verdict: "miss",
              response: <>The test says the lead is probably not zero. It does not say it is at least 2 points, and the
                interval reaches down to 0.8. On the world the lead is 1.36, below the 2 points that would pay.</>,
            },
            {
              label: "Label more cases, sized for a 2-point lead, and compare the same two models on those",
              verdict: "best",
              response: <>The decision hangs on whether the lead is above 2, and 500 cases cannot say. With models that
                disagree on 12% of cases, an interval of ±1 point takes about{" "}
                <M>{String.raw`1.96^2 \times 0.118/0.01^2 \approx 4{,}500`}</M> of them. If labels cost more than the possible
                gain, keep the old model.</>,
            },
            {
              label: "Keep the old model: 500 cases are too few to believe anything",
              verdict: "close",
              response: <>A fair default when labels are expensive. But a small test set makes intervals wide, not wrong. These
                cases do support &ldquo;better by somewhere between 1 and 7 points&rdquo;, which is a good reason to measure
                again.</>,
            },
            {
              label: "Test again on class 1 only, where the lead is clearest",
              verdict: "miss",
              response: <>Class 1 was singled out because it looked good on these same cases. Its lead is the largest part of a
                lucky draw, and shipping affects both classes.</>,
            },
          ]}
        />

        <h2>What the habits are worth</h2>
        <p>
          Each earlier page measured one mistake on its own. A real project strings the steps together: try some candidates,
          keep the best, compare it with what is running now. So put the whole project on trial. The candidates are the
          twenty forests of the <Link href={`${L}/many-comparisons`} style={link}>last page</Link>, 100 trees each, with
          accuracies between 0.906 and 0.910 on the world. There are 1,000 labelled test cases. The best candidate is
          compared with the shipped model by McNemar&rsquo;s exact test, the right test for the job.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Suppose the shipped model is as good as the twenty candidates. The best of the twenty on 1,000 cases is
            tested against it on the same 1,000 cases, at 0.05. How often does the project claim a win?</>}
          options={["About 2%", "About 5%", "About 12%", "About 64%"]}
          nudge="Locked in. The table below has the answer."
        />

        <p>
          The cell runs one such project on your cases, the 500 test cases and the 500 untouched ones from the last page, in
          four ways and against two shipped models. One is a forest of 400 trees, as good as the candidates. The other has
          only 10 trees and is about two points worse.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} />
        <CodeOutput>{outTwo}</CodeOutput>

        <p>
          On your cases all four plans get both answers right. One project cannot show the difference between them, so the
          table repeats it on 4,000 fresh sets of 1,000 cases. For each plan it gives the share of projects that claim a win,
          then the average lead reported and the average true lead, in points.
        </p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ ...th, borderBottom: "none" }} />
                <th style={{ ...th, borderBottom: "none", color: "var(--ink)" }} colSpan={3}>shipped model as good (400 trees)</th>
                <th style={{ ...th, borderBottom: "none", color: "var(--ink)", paddingLeft: 28 }} colSpan={3}>shipped model worse (10 trees)</th>
              </tr>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}>plan</th>
                <th style={th}>claims a win</th><th style={th}>reported</th><th style={th}>true</th>
                <th style={{ ...th, paddingLeft: 28 }}>claims a win</th><th style={th}>reported</th><th style={th}>true</th>
              </tr>
            </thead>
            <tbody>
              {PLANS.map(([k, name]) => (
                <tr key={k}>
                  <td style={{ ...td, textAlign: "left", paddingLeft: 0, color: "var(--muted)" }}>{name}</td>
                  {(["400", "10"] as const).map((s) => [
                    <td key={`${s}w`} style={{ ...td, paddingLeft: s === "10" ? 28 : 16 }}>{(100 * P[s][k][0]).toFixed(1)}%</td>,
                    <td key={`${s}r`} style={td}>{lead(P[s][k][1])}</td>,
                    <td key={`${s}t`} style={{ ...td, color: "var(--muted)" }}>{lead(P[s][k][2])}</td>,
                  ])}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p>
          <strong>When there is nothing to find,</strong> choosing and testing on the same cases claims a win in 12% of
          projects, with the right test and the right level. The other three plans do so in 1 to 2%. Only wins are counted
          here, so a level of 0.05 allows about 2.5%, and McNemar&rsquo;s exact test stays below its level when the two models
          disagree on only 16 cases in 1,000.
        </p>
        <p>
          <strong>When there is a real gain,</strong> the plans differ in the other direction. Correcting for twenty finds it
          in 58% of projects, and splitting the cases in 35%: half the cases cost more here than a stricter level does. But
          look at the leads. Both plans that choose on all the cases report 2.42 points where the truth is 1.85. Splitting
          reports 1.85. A correction protects the <em>verdict</em>. It does nothing for the <em>number</em>.
        </p>
        <p>
          <strong>Naming one candidate before looking</strong> beats both, 75% and an unbiased lead, because it needs no
          repair. It is available whenever the candidates are interchangeable, as seeds are, and it is a gamble when they are
          not. The general lesson is that every choice made before the test cases are opened is free, and every choice made
          after is paid for, in cases or in level.
        </p>

        <DecisionPoint
          accent={MINT}
          question={<>You have 1,000 labelled cases, twenty different configurations and a shipped model. Your manager will quote
            the improvement you report in a budget. How do you spend the cases?</>}
          options={[
            {
              label: "Choose on all 1,000, correct for twenty, and report the winner's lead",
              verdict: "close",
              response: <>The verdict is safe and has the better power. The lead is not: in the table this plan reported 2.42
                points for a true 1.85. If the number will be quoted, it needs cases that did not choose the winner.</>,
            },
            {
              label: "Choose on all 1,000 and report the winner's 95% interval",
              verdict: "miss",
              response: <>That interval was built for a model named in advance. The winner was named by the same luck the
                interval is supposed to measure.</>,
            },
            {
              label: "Choose by cross-validation on the training rows, then test the one winner on all 1,000",
              verdict: "best",
              response: <>The training rows can do the choosing, noisily, at no cost in labels. That leaves one model and 1,000
                cases it has never met: no correction, full power, and a lead you can quote.</>,
            },
            {
              label: "Choose on 500 and test on the other 500",
              verdict: "close",
              response: <>Sound, and the lead is unbiased. It gives half the labels to a job the training rows could have done,
                and the power drops with them: 35% against 58% in the table.</>,
            },
          ]}
        />

        <h2>The checklist</h2>
        <p>
          Twelve lines, in the order the work happens. Each one carries the price of skipping it, as measured somewhere in
          this track.
        </p>

        <h3>Before the test cases are opened</h3>
        <ol style={list}>
          <li>
            <strong>Do the test cases look like the ones the model will meet?</strong> No test on this map can see a wrong
            population. The <Link href="/learn/message-routing-capstone/the-split" style={link}>message-routing capstone</Link>{" "}
            scored 0.925 on a random split and 0.824 on new threads, a gap no interval would have shown.
          </li>
          <li>
            <strong>What is one independent case?</strong> If cases come in groups, count and resample groups. On test sets
            made of 50 groups of ten near neighbours, the usual 95% interval covered{" "}
            <Link href={`${L}/chi-squared-tests`} style={link}>60%</Link>.
          </li>
          <li>
            <strong>Which one comparison decides?</strong> Write down the metric, the slices, the side and the level. Picking
            the side after looking raises 4% of false alarms to <Link href={`${L}/the-logic-of-a-test`} style={link}>8%</Link>.
          </li>
          <li>
            <strong>How small a gain matters, and can this many cases see it?</strong> The challenger&rsquo;s 1.36 points need{" "}
            <Link href={`${L}/power-and-sample-size`} style={link}>4,252 shared cases or 21,575 separate ones</Link>.
          </li>
        </ol>

        <h3>While you work</h3>
        <ol start={5} style={list}>
          <li>
            <strong>Choose on some cases, judge on others.</strong> Choosing and testing on the same 1,000 claimed a win over
            an equal model in 12% of projects.
          </li>
          <li>
            <strong>Score every model on the same cases, and keep the per-case results.</strong> A pair of accuracies cannot
            be turned back into a table of disagreements.
          </li>
          <li>
            <strong>Look once.</strong> Ten looks at an A/B test with no difference in it declared one{" "}
            <Link href={`${L}/z-tests`} style={link}>20%</Link> of the time, a hundred looks 38%.
          </li>
          <li>
            <strong>Count everything you try.</strong> Ten slices of a noise feature gave a finding in{" "}
            <Link href={`${L}/many-comparisons`} style={link}>39%</Link> of test sets, and in 5% after Holm&rsquo;s correction.
          </li>
        </ol>

        <h3>In the report</h3>
        <ol start={9} style={list}>
          <li>
            <strong>Every score with its number of cases and its interval.</strong> 0.824 on 500 cases is 0.788 to 0.855.
          </li>
          <li>
            <strong>The lead first, with a paired interval, and the p-value after it.</strong> The interval says how big. The
            p-value alone does not.
          </li>
          <li>
            <strong>What varied.</strong> Test cases, training rows or seeds: a standard error covers only what was drawn
            again. Intervals from five seeds on one shared test set covered{" "}
            <Link href={`${L}/t-intervals`} style={link}>42%</Link>.
          </li>
          <li>
            <strong>What the test could not see.</strong> &ldquo;No significant difference&rdquo; on 500 cases missed the
            challenger&rsquo;s real lead <Link href={`${L}/two-models-one-test-set`} style={link}>87%</Link> of the time. Give
            the interval, and how many comparisons were run.
          </li>
        </ol>

        <DecisionPoint
          accent={MINT}
          question={<>A colleague&rsquo;s report reads: &ldquo;Accuracy 0.93 on 20,000 cases, interval 0.926 to 0.934. The
            cases are a random tenth of last year&rsquo;s messages, the other nine tenths trained the model.&rdquo; It will run
            on next month&rsquo;s messages. What do you ask about first?</>}
          options={[
            {
              label: "The interval: Wilson, or the plug-in one?",
              verdict: "miss",
              response: <>On 20,000 cases at 0.93 they agree to the third decimal.</>,
            },
            {
              label: "The split: how much of the test tenth has a near-copy in the training nine tenths?",
              verdict: "best",
              response: <>Messages from one conversation, or one sender, land on both sides of a random split, and next
                month&rsquo;s will not have that help. This is line 1 of the checklist, and it can be worth ten points when the
                whole interval is under one.</>,
            },
            {
              label: "The size: is 20,000 enough?",
              verdict: "miss",
              response: <>The interval is under a point wide. More cases of the same kind would only make a possibly wrong
                number more precise.</>,
            },
            {
              label: "The seeds: was the model trained more than once?",
              verdict: "close",
              response: <>Worth knowing, since the interval covers the test cases and not the training. For a model of this kind
                it is a fraction of a point, and the split can be worth ten.</>,
            },
          ]}
        />

        <Callout color={MINT} title="Checklists with a record">
          <p style={{ marginBottom: 0 }}>
            Written reporting rules have a history of their own. Medicine agreed on the CONSORT statement in 1996, a
            checklist and flow diagram for reporting randomised trials, and many journals now ask authors to complete it.
            Trials are also registered before they start, main outcome included, so that a reader can see whether the
            comparison in the paper is the one that was planned. Machine learning followed later: Joelle Pineau&rsquo;s
            reproducibility checklist became part of submitting a paper to the NeurIPS conference in 2019, and it asks for
            error bars and for how they were computed, which are lines 9 and 11 above.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Each of these arrives the way a question does at work, without the name of a method. Decide which ending of the
          map it belongs to before opening the solution.
        </p>

        <Worked
          n={1}
          verify="6.857, 0.0200, 0.0051, 0.0349"
          title="Is the new spam filter better?"
          technique="same cases, right or wrong: only the disagreements speak"
          given={<>Two spam filters are run on the same 1,200 messages. Both are right on 1,040, only the old one on 30, only
            the new one on 54, and neither on 76. Test the difference and give a 95% interval for the lead.</>}
          read={<>Which of two is better, on the same cases, with a right-or-wrong score.</>}
          plan={<>McNemar&rsquo;s statistic from the 30 and the 54. The lead is their difference over all 1,200, and its variance
            comes from the column of −1, 0 and +1.</>}
          parts={[
            {
              title: <>The test</>,
              steps: [
                { do: <>Both filters judged the same messages, right or wrong. That’s McNemar’s test. Only the disagreements count, 30 and 54.</>, math: r`X^2 = \frac{(54 - 30)^2}{54 + 30} = \frac{576}{84} = 6.857` },
              ],
              so: <>6.857, with p = 0.0088. The new one is better.</>,
            },
            {
              title: <>The interval for the lead</>,
              steps: [
                { do: <>The lead is the difference, over <em>all</em> messages.</>, math: r`\frac{54 - 30}{1200} = 0.0200` },
                { do: <>Its standard error:</>, math: r`\frac{\sqrt{84 - \frac{24^2}{1200}}}{1200} = 0.00762` },
                { do: <>Multiply by 1.96.</>, math: r`1.96 \cdot 0.00762 = 0.0149` },
                { do: <>Take it away, and add it.</>, math: r`0.0200 - 0.0149 = 0.0051, \qquad 0.0200 + 0.0149 = 0.0349` },
              ],
              so: <>2.0 points, from 0.5 to 3.5</>,
            },
          ]}
          answer={<><M>{String.raw`X^2 = 6.857`}</M>, p = 0.0088; the new filter leads by 2.0 points, 0.5 to 3.5.</>}
          check={<><M>{String.raw`0.0200/0.00762 = 2.63`}</M> and <M>{String.raw`\sqrt{6.857} = 2.62`}</M>. The test and the
            interval agree, as they must up to the small difference in their variances.</>}
          trap={<>Comparing the two accuracies, 0.892 and 0.912, with a two-proportion test. It gives z = 1.65 and hides a real
            lead behind the noise the filters share.</>}
        />

        <Worked
          n={2}
          verify="3.000, 0.8078, 1.114"
          title="Twenty-five leads and no test set"
          technique="fits that share training rows are not independent: add the test-to-train ratio to 1/J"
          given={<>There is no test set, only training rows. Five repetitions of 5-fold cross-validation give 25 leads of
            recipe B over recipe A, with mean 0.9 points and standard deviation 1.5. Compute the plain t, the standard error
            that allows for the shared rows, and the t it gives. (The 95% point of t on 24 degrees of freedom is 2.064.)</>}
          read={<>Which of two is better, with only training rows: two recipes, compared across folds.</>}
          plan={<>The corrected resampled t. With five folds each test part is a quarter of its training part.</>}
          parts={[
            {
              title: <>The plain t</>,
              steps: [
                { do: <>It treats the 25 leads as independent.</>, math: r`t = \frac{0.9}{1.5/\sqrt{25}} = \frac{0.9}{0.3} = 3.000` },
              ],
              so: <>3.000</>,
            },
            {
              title: <>The corrected standard error</>,
              steps: [
                { do: <>The leads share their training rows. So add the size of a test part over that of a training part. With 5 folds that’s 1 to 4.</>, math: r`1.5\sqrt{\frac{1}{25} + \frac14} = 1.5 \cdot 0.5385 = 0.8078` },
              ],
              so: <>0.8078</>,
            },
            {
              title: <>The corrected t</>,
              steps: [
                { do: <>Divide the same lead by it.</>, math: r`t = \frac{0.9}{0.8078} = 1.114` },
              ],
              so: <>1.114. That’s below 2.064, so no difference is shown.</>,
            },
          ]}
          answer={<>Plain t 3.000, corrected standard error 0.8078, corrected t 1.114.</>}
          check={<>The correction multiplies the standard error by <M>{String.raw`\sqrt{1 + 25/4} = 2.69`}</M>, and{" "}
            <M>{String.raw`3.000/2.69 = 1.114`}</M>.</>}
          trap={<>Running more repetitions to reach significance. As <M>J</M> grows the plain t climbs without limit, and the
            corrected one stops at <M>{String.raw`0.9/(1.5 \times 0.5) = 1.2`}</M>.</>}
        />

        <Worked
          n={3}
          verify="0.0075, 5.5, 72.7, 0.041"
          title="No failures in 400"
          technique="zero events: 3 over the number of independent cases, once you know that number"
          given={<>A safety filter is tested on 400 messages and misses none. The messages come from 40 users, ten from each,
            and two messages from one user are alike enough that their outcomes have correlation 0.5. Give the 95% upper
            bound on the miss rate if the messages were independent, the factor by which the grouping inflates the variance,
            the number of independent messages the 400 are worth, and the bound that goes with it.</>}
          read={<>How good is one rate, with a count of zero, and with cases that are not separate draws.</>}
          plan={<>The rule of three gives <M>{String.raw`3/n`}</M>. Replace <M>n</M> by the effective number,{" "}
            <M>{String.raw`n/(1 + (m - 1)\rho)`}</M>.</>}
          parts={[
            {
              title: <>As if the messages were independent</>,
              steps: [
                { do: <>With no miss in 400, use the rule of three.</>, math: r`\frac{3}{400} = 0.0075` },
              ],
              so: <>0.75%</>,
            },
            {
              title: <>What the grouping does</>,
              steps: [
                { do: <>Ten messages come from each user, and they’re alike. That inflates the variance by</>, math: r`1 + (10 - 1) \cdot 0.5 = 5.5` },
              ],
              so: <>5.5 times</>,
            },
            {
              title: <>What the 400 are worth</>,
              steps: [
                { do: <>Divide by that.</>, math: r`\frac{400}{5.5} = 72.7` },
              ],
              so: <>72.7 independent messages</>,
            },
            {
              title: <>The honest bound</>,
              steps: [
                { do: <>Use the rule of three again, with this number.</>, math: r`\frac{3}{72.7} = 0.041` },
              ],
              so: <>4.1%, over five times as much</>,
            },
          ]}
          answer={<>0.75% as if independent; a factor of 5.5; 72.7 effective messages; a bound of 4.1%.</>}
          check={<>The bound must lie between the ones for 400 independent messages, 0.75%, and for 40 users who each count
            once, <M>{String.raw`3/40 = 7.5\%`}</M>. It does.</>}
          trap={<>Reporting &ldquo;0% misses&rdquo;, or a plug-in interval of 0 ± 0. Zero is the count where the plug-in
            interval has nothing to say.</>}
        />

        <Worked
          n={4}
          verify="0.144, 1568"
          title="The best of twelve prompts"
          technique="correct for the search now, or size a fresh test for one candidate"
          given={<>Twelve prompts are compared with the current one on the same 800 cases. The best leads by 2 points with
            p = 0.012. What is its p-value once the search is counted? The two prompts disagree on 8% of cases. How many
            fresh cases would find a true lead of 2 points with 80% power?</>}
          read={<>Two questions: what to say about the best of many, and how many cases to label.</>}
          plan={<>Bonferroni for the first. For the second, the paired sample-size formula with{" "}
            <M>{String.raw`\psi = 0.08`}</M> and <M>{String.raw`\delta = 0.02`}</M>.</>}
          parts={[
            {
              title: <>The corrected p-value</>,
              steps: [
                { do: <>You looked at twelve prompts and picked the best. So multiply by 12.</>, math: r`12 \cdot 0.012 = 0.144` },
              ],
              so: <>0.144. It’s no evidence any more.</>,
            },
            {
              title: <>Fresh cases</>,
              steps: [
                { do: <>For two prompts on the same cases, the formula needs the spread without a lead and with it.</>, math: r`\sqrt{0.08} = 0.2828, \qquad \sqrt{0.08 - 0.02^2} = 0.2821` },
                { do: <>Put them in.</>, math: r`1.96 \cdot 0.2828 + 0.8416 \cdot 0.2821 = 0.7918` },
                { do: <>Divide by the lead, and square.</>, math: r`n = \left(\frac{0.7918}{0.02}\right)^2 = 1567.4` },
              ],
              so: <>1,568 cases</>,
            },
          ]}
          answer={<>A corrected p of 0.144; 1,568 fresh cases.</>}
          check={<>The shortcut <M>{String.raw`7.85\,\psi/\delta^2 = 7.85 \times 0.08/0.0004 = 1570`}</M> agrees.</>}
          trap={<>Planning with the lead you just saw. The best of twelve overstates its lead, so a study sized for it is too
            small. Plan with the smallest lead worth having.</>}
        />

        <Practice
          problems={VERDICT_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, drawn from the whole track and mixed on purpose: no statement says which method it wants, so
            find its place on the map first. Tests are two-sided at 0.05, <M>{String.raw`z = 1.96`}</M> for 95% and 0.8416 for
            80% power. The third band has progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Different names, one statistic.</strong> A chi-squared on one degree of freedom is a squared z, so either
            can be read off the other.
          </li>
          <li>
            <strong>An interval contains its test.</strong> The lead over the half-width, times 1.96, is z.
          </li>
          <li>
            <strong>Compare plans by their distance to the cut-off.</strong> Splitting shrinks the average z; correcting raises
            the cut-off. Whichever leaves more room has more power.
          </li>
          <li>
            <strong>Ask what was drawn again.</strong> Repeating the part that did not vary makes a number precise without
            making it right.
          </li>
        </ul>

        <Proof title="why McNemar's test is a paired t-test, and why fresh cases keep the level whatever chose the winner">
          <p>
            <strong>One statistic, two names.</strong> Give each shared case the value{" "}
            <M>{String.raw`d_i = +1`}</M> if only the second model is right, <M>{String.raw`-1`}</M> if only the first, and 0
            otherwise. With <M>b</M> cases at <M>{String.raw`-1`}</M> and <M>c</M> at <M>{String.raw`+1`}</M>,{" "}
            <M>{String.raw`\sum d_i = c - b`}</M> and <M>{String.raw`\sum d_i^2 = b + c`}</M>. If the two models are equally
            good, <M>{String.raw`E[d_i] = 0`}</M>, so the variance per case is <M>{String.raw`E[d_i^2]`}</M>, estimated by{" "}
            <M>{String.raw`(b + c)/n`}</M>. The z statistic built with it is
          </p>
          <MathBlock>{String.raw`z = \frac{\bar d}{\sqrt{(b + c)/n^2}} = \frac{c - b}{\sqrt{b + c}}, \qquad z^2 = \frac{(c - b)^2}{b + c} = X^2,`}</MathBlock>
          <p>
            which is McNemar&rsquo;s. The paired t-test on the same column does not assume the mean is 0 when it estimates the
            variance, so it uses{" "}
            <M>{String.raw`s^2 = \frac{1}{n - 1}\big(b + c - (c - b)^2/n\big)`}</M>, and
          </p>
          <MathBlock>{String.raw`t^2 = \frac{n\,\bar d^2}{s^2} = \frac{(n - 1)(c - b)^2/n}{b + c - (c - b)^2/n} = X^2\,\frac{n - 1}{n - X^2}.`}</MathBlock>
          <p>
            On your test set <M>{String.raw`X^2 = 6.119`}</M> and <M>{String.raw`n = 500`}</M>, so{" "}
            <M>{String.raw`t = 2.486`}</M> against <M>{String.raw`z = 2.474`}</M>. The two tests differ by a factor that
            tends to 1, and running the paired t on zeros and ones is not a mistake.
          </p>
          <p>
            <strong>Fresh cases.</strong> Let <M>W</M> be the candidate chosen from the first set of cases, by any rule at all,
            and let the second set be independent of the first. Write <M>{String.raw`I_0`}</M> for the candidates that are
            truly no better than the shipped model. A false win needs a chosen <M>{String.raw`j \in I_0`}</M> whose test
            rejects on the second set, and the choice is independent of that test, so
          </p>
          <MathBlock>{String.raw`\begin{gathered} P(\text{false win}) = \sum_{j \in I_0} P(W = j,\ \text{test of } j \text{ rejects}) \\ = \sum_{j \in I_0} P(W = j)\,P(\text{test of } j \text{ rejects}) \le \alpha \sum_{j \in I_0} P(W = j) \le \alpha. \end{gathered}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The number of candidates never appears. On the same cases the middle step fails, because the choice and the test
            see the same luck, and all that can be said is{" "}
            <M>{String.raw`P(\text{false win}) \le \sum_{j \in I_0} P(\text{test of } j \text{ rejects}) \le m\alpha`}</M>.
            Testing each at <M>{String.raw`\alpha/m`}</M> brings that back to <M>{String.raw`\alpha`}</M>, which is
            Bonferroni&rsquo;s correction. The same argument with an average in place of a probability gives{" "}
            <M>{String.raw`E[\hat\delta'_W \mid W] = \delta_W`}</M>, the unbiased lead in the third row of the table.
          </p>
        </Proof>

        <Quiz
          title="The track, in ten questions"
          accent={MINT}
          questions={QUIZ}
        />

        <Callout color={MINT} title="Where to use it">
          <p style={{ marginBottom: 0 }}>
            That is the end of the track. The next place to apply it is{" "}
            <Link href="/learn/model-selection" style={link}>model selection</Link>, where the choosing is done by
            cross-validation and the question becomes how to choose well and still have something left to judge with. The{" "}
            <Link href="/learn/message-routing-capstone" style={link}>message-routing capstone</Link> has a full bake-off to
            try the checklist on: read its results table with line 1, line 6 and line 8 in hand.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Two models, one test set", href: `${L}/two-models-one-test-set` },
            { label: "Comparing across folds", href: `${L}/comparing-across-folds` },
            { label: "Many comparisons", href: `${L}/many-comparisons` },
            { label: "Power and sample size", href: `${L}/power-and-sample-size` },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/many-comparisons", label: "Many comparisons" }}
          next={{ href: "/learn/model-selection", label: "Model selection", lead: "Next track:" }}
        />
      </div>
    </article>
  );
}

const QUIZ = [
  {
    q: <>A model scores 0.84 on 400 test cases. How does the standard error change if you label 1,200 more, 1,600 in all?</>,
    options: ["It halves", "It falls to a quarter", "It does not change", "It falls by 1,200 cases' worth, which depends on the labels"],
    answer: 0,
    explain: <>The standard error goes like 1/√n, and 1,600 is four times 400. It falls from 1.8 points to 0.9.</>,
  },
  {
    q: <>Why does the sample variance divide by n − 1?</>,
    options: [
      "Because one case is always an outlier",
      "Because deviations from the sample's own mean are, on average, a little too small",
      "Because it makes the standard deviation unbiased",
      "Because the t-distribution requires it",
    ],
    answer: 1,
    explain: <>The sample mean sits closer to its own cases than the true mean does. Dividing by n − 1 makes the variance
      unbiased. The standard deviation, its square root, is still a little low on average.</>,
  },
  {
    q: <>A 95% interval for an accuracy is 0.79 to 0.86. What is the 95% about?</>,
    options: [
      "95% of future test sets will score between 0.79 and 0.86",
      "95% of the cases are classified with this accuracy",
      "The recipe: over many test sets, 95% of the intervals it makes contain the true accuracy",
      "There is a 95% chance that the model is better than 0.79",
    ],
    answer: 2,
    explain: <>It is a promise about the recipe. A fresh test set&rsquo;s score lands inside the interval you already have only
      about 83% of the time, because that score has noise of its own.</>,
  },
  {
    q: <>A test of &ldquo;this model is 86% accurate&rdquo; gives p = 0.03. Which statement is right?</>,
    options: [
      "The probability that the claim is true is 3%",
      "If the claim were true, a score at least this far from it would come up 3% of the time",
      "The model's accuracy is 3 points away from 86%",
      "The result would repeat in 97% of new test sets",
    ],
    answer: 1,
    explain: <>A p-value is computed as if the claim were true, so it cannot be the probability that it is true. It also says
      nothing about how far off the claim is. That is the interval&rsquo;s job.</>,
  },
  {
    q: <>Ninety test cases, no errors at all. What can you say about the error rate at 95%?</>,
    options: ["It is 0%", "It is below about 3.3%", "It is below about 1.1%", "Nothing: a rate needs at least one error"],
    answer: 1,
    explain: <>The rule of three: 3/90 = 3.3%. The plug-in interval would say 0 ± 0.</>,
  },
  {
    q: <>Two models are run on the same test cases, and you have the log-loss of each case under each model. Which test?</>,
    options: ["Welch's t-test on the two columns", "The paired t-test on the differences", "McNemar's test", "A chi-squared test"],
    answer: 1,
    explain: <>Same cases, a number per case. On 500 shared cases it found the early model&rsquo;s gap 92% of the time, and Welch
      on the same columns never did. McNemar&rsquo;s test is for right-or-wrong scores.</>,
  },
  {
    q: <>&ldquo;We found no significant difference between A and B on 300 cases.&rdquo; What does that establish?</>,
    options: [
      "A and B are equally good",
      "Any difference is too small to matter",
      "Little on its own: 300 cases miss most gaps of a few points",
      "The better-scoring model is better by chance",
    ],
    answer: 2,
    explain: <>Without the power, or better the interval for the gap, a miss and a tie look the same. On 500 cases McNemar&rsquo;s
      test misses the challenger&rsquo;s real lead 87% of the time.</>,
  },
  {
    q: <>Ten repetitions of 10-fold cross-validation give 100 leads. Why is a plain t-test on them wrong?</>,
    options: [
      "Because 100 leads are too few",
      "Because leads are not normally distributed",
      "Because the 100 fits share training rows and test rows, so the leads are far from 100 independent draws",
      "Because cross-validation is biased",
    ],
    answer: 2,
    explain: <>With no gap at all it declared one 44% of the time. The corrected t adds the test-to-train ratio to 1/J, and that
      part does not shrink with more repetitions.</>,
  },
  {
    q: <>You tried thirty configurations and the best scored 0.91 on the validation set. What is the best estimate of its accuracy?</>,
    options: [
      "0.91",
      "0.91 minus one standard error",
      "The average of the thirty",
      "Its score on cases that played no part in choosing it",
    ],
    answer: 3,
    explain: <>The best of many is the truth plus the luckiest noise. How much to take off depends on how alike the thirty are,
      which is hard to know. Untouched cases avoid the question.</>,
  },
  {
    q: <>Which of these can no interval or test on this page repair?</>,
    options: [
      "A test set that is small",
      "A test set drawn from a different population than the one the model will meet",
      "Twenty comparisons on one test set",
      "Two models that share most of their errors",
    ],
    answer: 1,
    explain: <>Small sets give wide intervals, many comparisons have corrections, and shared errors are what pairing is for. A
      wrong population gives a narrow interval around the wrong number.</>,
  },
];

const codeOne = `from scipy.stats import binomtest, norm

y, a, b = y_world[test], model.predict(X_world[test]), challenger.predict(X_world[test])
n, z, rng = y.size, 1.96, np.random.default_rng(20)

def f1(y, h):
    return 2 * np.sum((h == 1) & (y == 1)) / (np.sum(h == 1) + np.sum(y == 1))

print(f"{n} test cases, none used in training or in choosing between the models")
for name, h in (("model", a), ("challenger", b)):
    p = np.mean(h == y)                                          # accuracy with a Wilson interval
    mid, half = p + z * z / (2 * n), z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    lo, hi = (mid - half) / (1 + z * z / n), (mid + half) / (1 + z * z / n)
    I = rng.integers(0, n, (2000, n))                            # F1 with a bootstrap interval
    f = np.quantile([f1(y[i], h[i]) for i in I], [0.025, 0.975])
    print(f"  {name:<11} accuracy {p:.3f} ({lo:.3f} to {hi:.3f})   F1 {f1(y, h):.3f} ({f[0]:.3f} to {f[1]:.3f})")

def lead(s):                                                     # the paired comparison on the cases in s
    only_a, only_b = np.sum((a == y) & (b != y) & s), np.sum((a != y) & (b == y) & s)
    return only_a, only_b, binomtest(int(only_b), int(only_a + only_b), 0.5).pvalue

everyone = np.ones(n, bool)
A, B, p = lead(everyone)
gap, se = (B - A) / n, np.sqrt(A + B - (B - A) ** 2 / n) / n
print(f"  lead of the challenger: {100 * gap:+.1f} points, 95% interval {100 * (gap - z * se):+.1f} to {100 * (gap + z * se):+.1f}")
print(f"  they disagree on {A + B} cases, {A} to {B}: McNemar's exact p = {p:.4f}")
print("by true class, a comparison planned in advance: two tests, so each must reach 0.05/2")
for c in (0, 1):
    A1, B1, p1 = lead(y == c)
    print(f"  class {c}: {np.sum(y == c)} cases, disagreements {A1} to {B1}, p = {p1:.4f}")
see = (z + norm.ppf(0.8)) * np.sqrt((A + B) / n / n)             # the lead found 80% of the time
print(f"what {n} cases can see: a true lead of {100 * see:.1f} points, 80% of the time")`;

const codeOneLib = `from scipy.stats import norm
from sklearn.metrics import accuracy_score, f1_score
from statsmodels.stats.contingency_tables import mcnemar
from statsmodels.stats.proportion import proportion_confint

y, a, b = y_world[test], model.predict(X_world[test]), challenger.predict(X_world[test])
n, z, rng = y.size, 1.96, np.random.default_rng(20)

print(f"{n} test cases, none used in training or in choosing between the models")
for name, h in (("model", a), ("challenger", b)):
    lo, hi = proportion_confint(np.sum(h == y), n, method="wilson")
    I = rng.integers(0, n, (2000, n))
    f = np.quantile([f1_score(y[i], h[i]) for i in I], [0.025, 0.975])
    print(f"  {name:<11} accuracy {accuracy_score(y, h):.3f} ({lo:.3f} to {hi:.3f})   F1 {f1_score(y, h):.3f} ({f[0]:.3f} to {f[1]:.3f})")

def table(s):                                                    # rows: model right, wrong; columns: challenger
    u, v = (a == y)[s], (b == y)[s]
    return np.array([[np.sum(u & v), np.sum(u & ~v)], [np.sum(~u & v), np.sum(~u & ~v)]])

T = table(np.ones(n, bool))
A, B = T[0, 1], T[1, 0]
gap, se = (B - A) / n, np.sqrt(A + B - (B - A) ** 2 / n) / n
print(f"  lead of the challenger: {100 * gap:+.1f} points, 95% interval {100 * (gap - z * se):+.1f} to {100 * (gap + z * se):+.1f}")
print(f"  they disagree on {A + B} cases, {A} to {B}: McNemar's exact p = {mcnemar(T, exact=True).pvalue:.4f}")
print("by true class, a comparison planned in advance: two tests, so each must reach 0.05/2")
for c in (0, 1):
    T1 = table(y == c)
    print(f"  class {c}: {np.sum(y == c)} cases, disagreements {T1[0, 1]} to {T1[1, 0]}, p = {mcnemar(T1, exact=True).pvalue:.4f}")
see = (z + norm.ppf(0.8)) * np.sqrt((A + B) / n / n)
print(f"what {n} cases can see: a true lead of {100 * see:.1f} points, 80% of the time")`;

const outOne = `500 test cases, none used in training or in choosing between the models
  model       accuracy 0.824 (0.788 to 0.855)   F1 0.831 (0.796 to 0.863)
  challenger  accuracy 0.862 (0.829 to 0.889)   F1 0.872 (0.839 to 0.901)
  lead of the challenger: +3.8 points, 95% interval +0.8 to +6.8
  they disagree on 59 cases, 20 to 39: McNemar's exact p = 0.0183
by true class, a comparison planned in advance: two tests, so each must reach 0.05/2
  class 0: 243 cases, disagreements 12 to 13, p = 1.0000
  class 1: 257 cases, disagreements 8 to 26, p = 0.0029
what 500 cases can see: a true lead of 4.3 points, 80% of the time`;

const codeTwo = `from scipy.stats import binomtest
from sklearn.ensemble import RandomForestClassifier

# 1,000 labelled cases: your 500 test cases and the 500 untouched ones from the last page
fresh = np.random.default_rng(1).choice(np.setdiff1d(np.arange(N), test), size=500, replace=False)
cases = np.r_[test, fresh]
Xc, yc = X_world[cases], y_world[cases]

def verdicts(trees, seed):
    return RandomForestClassifier(trees, random_state=seed).fit(X_train, y_train).predict(Xc) == yc

candidates = np.array([verdicts(100, s) for s in range(20)])     # twenty forests, one row each
first, second, every = slice(0, 500), slice(500, 1000), slice(0, 1000)

def judge(shipped, j, s, level):
    "Candidate j against the shipped model on the cases in s."
    ahead, behind = np.sum(candidates[j, s] & ~shipped[s]), np.sum(~candidates[j, s] & shipped[s])
    p = binomtest(int(ahead), int(ahead + behind), 0.5).pvalue if ahead + behind else 1.0
    lead = 100 * (ahead - behind) / (s.stop - s.start)
    verdict = "claim a win" if p <= level and lead > 0 else "no claim"
    return f"seed {j:>2}  {ahead:>2} to {behind:<2} {lead:+.1f} pts   p = {p:.6f} vs {level:<6}  {verdict}"

for trees in (400, 10):
    shipped = verdicts(trees, 0)
    best_all = int(candidates.sum(axis=1).argmax())
    best_first = int(candidates[:, first].sum(axis=1).argmax())
    print(f"shipped model: a forest of {trees} trees")
    print("  choose and test on all 1,000    ", judge(shipped, best_all, every, 0.05))
    print("  the same, corrected for twenty  ", judge(shipped, best_all, every, 0.05 / 20))
    print("  choose on 500, test on the rest ", judge(shipped, best_first, second, 0.05))
    print("  name seed 0 first, test on all  ", judge(shipped, 0, every, 0.05))`;

const outTwo = `shipped model: a forest of 400 trees
  choose and test on all 1,000     seed 14   7 to 4  +0.3 pts   p = 0.548828 vs 0.05    no claim
  the same, corrected for twenty   seed 14   7 to 4  +0.3 pts   p = 0.548828 vs 0.0025  no claim
  choose on 500, test on the rest  seed 14   2 to 2  +0.0 pts   p = 1.000000 vs 0.05    no claim
  name seed 0 first, test on all   seed  0   3 to 5  -0.2 pts   p = 0.726562 vs 0.05    no claim
shipped model: a forest of 10 trees
  choose and test on all 1,000     seed 14  43 to 8  +3.5 pts   p = 0.000001 vs 0.05    claim a win
  the same, corrected for twenty   seed 14  43 to 8  +3.5 pts   p = 0.000001 vs 0.0025  claim a win
  choose on 500, test on the rest  seed 14  17 to 5  +2.4 pts   p = 0.016901 vs 0.05    claim a win
  name seed 0 first, test on all   seed  0  39 to 9  +3.0 pts   p = 0.000015 vs 0.05    claim a win`;
