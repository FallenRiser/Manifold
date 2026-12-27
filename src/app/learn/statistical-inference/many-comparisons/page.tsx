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
import SelectionLab from "@/components/labs/SelectionLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { UNION_PROBLEMS } from "@/content/inference/union";

const r = String.raw;
export const metadata = {
  title: "Many comparisons — Manifold",
  description:
    "What happens to the 5% when many tests are run and the best result is reported: the family-wise error rate, the Bonferroni and Holm corrections, the winner's curse and the untouched test set. On a world with known truth, twenty random forests that differ only in their seed are all within 0.4 points of each other, yet the best on a 500-case test set scores 0.918 against a true 0.908; twenty intervals on one shared test set miss together 18% of the time, on separate test sets 65%. A slice audit on a pure-noise feature flags two slices at 0.05 and none after correction. Four worked examples, then thirteen problems with complete solutions.",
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

export default function ManyComparisonsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Many comparisons</>}
        intro={<>Every test on these pages has been one test, run once, and its 5% was a promise about that one test. Real
          projects try twenty seeds, twenty configurations, ten slices of the data, and report what stands out. The
          5% does not survive that, and neither does the score of whatever came out on top. This page measures both
          on the running world and shows the two standard repairs: correct the tests, and score the winner again on
          cases that played no part in choosing it.</>}
      />

      <div className="lesson">
        <h2>Twenty forests from one recipe</h2>
        <p>
          A random forest draws its bootstrap samples and its candidate features at random, so the same recipe with a
          different seed gives a slightly different model. The first cell fits twenty forests on the 2,000 training
          rows, default settings, seeds 0 to 19, and scores each on your 500 test cases. It then takes the best one
          and scores it again on 500 other cases from the world, and on the whole world. In the browser the twenty fits
          take about twenty seconds.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          On your test set the seeds range from 0.894 to 0.918, and seed 14 wins. On the whole world the twenty forests
          lie between 0.9057 and 0.9095, and seed 14 is 0.9080, exactly their average. The truly best is seed 5, at
          0.9095, which scored 0.908 on your test set and came nowhere near winning. The 2.4-point spread on your test set is the noise of
          500 cases; the real differences between seeds are less than half a point. Reporting 0.918 would credit seed 14 with a point of skill it does not
          have. The untouched cases agree: they give it 0.900, a little unkind in the other direction, as any single
          test set can be. The average of the twenty, 0.9068, is a far better estimate of what any of them will do.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>The family-wise error rate.</strong> When <M>m</M> null hypotheses are tested together, the
            family-wise error rate is the chance of rejecting at least one that is true. For <M>m</M> independent tests
            of true nulls at level <M>{String.raw`\alpha`}</M> each,
          </p>
          <MathBlock>{String.raw`\text{FWER} = 1 - (1 - \alpha)^m, \qquad 1 - 0.95^{20} = 0.64.`}</MathBlock>
          <p>
            <strong>Bonferroni.</strong> Reject <M>{String.raw`H_i`}</M> when <M>{String.raw`p_i \le \alpha/m`}</M>. Then{" "}
            <M>{String.raw`\text{FWER} \le \alpha`}</M>, whatever the dependence between the tests. For intervals, give
            each its level <M>{String.raw`1 - \alpha/m`}</M>; all <M>m</M> then cover together with probability at least{" "}
            <M>{String.raw`1 - \alpha`}</M>.
          </p>
          <p>
            <strong>Holm.</strong> Sort the p-values, <M>{String.raw`p_{(1)} \le \dots \le p_{(m)}`}</M>. Reject{" "}
            <M>{String.raw`H_{(1)}, H_{(2)}, \dots`}</M> in turn while{" "}
            <M>{String.raw`p_{(i)} \le \alpha/(m - i + 1)`}</M>, and stop at the first that fails. The same guarantee,
            and it rejects everything Bonferroni does, sometimes more.
          </p>
          <p>
            <strong>The winner&rsquo;s curse.</strong> If <M>{String.raw`\hat\theta_W`}</M> is the best of{" "}
            <M>m</M> estimates, <M>{String.raw`E[\hat\theta_W - \theta_W] \ge 0`}</M>: the winner&rsquo;s score
            overstates its truth. Scored again on cases that played no part in choosing it, the estimate is unbiased.
          </p>
        </div>

        <PredictPrompt
          accent={MINT}
          prompt={<>Give each of the twenty forests its own 95% interval from one shared 500-case test set. Over many such
            test sets, how often does at least one of the twenty intervals miss its forest&rsquo;s true accuracy?</>}
          options={["About 64%, the formula", "About 5%", "About 18%", "About 95%"]}
          nudge="Locked in. The lab answers it."
        />

        <h2>Twenty intervals at once</h2>
        <p>
          The formula <M>{String.raw`1 - 0.95^{20}`}</M> assumes the twenty verdicts are independent. Twenty forests scored
          on the same cases are not. Two seeds disagree on only 2% of the world&rsquo;s cases, so a test set that is kind
          to one forest is kind to all of them: the correlation between two seeds&rsquo; scores is 0.88. Their intervals
          move up and down together, and when one misses, others miss with it. The family-wise error lies somewhere
          between 5%, for twenty copies of one test, and 64%, for twenty independent ones.
        </p>
        <p>
          The same correlation decides the winner&rsquo;s curse. The common part of the noise, how kind the test set is
          overall, lifts every score at once and cannot make one forest look better than another. Only each
          forest&rsquo;s own part of the noise can be selected for, and with correlation 0.88 that is the share{" "}
          <M>{String.raw`\sqrt{1 - 0.88} = 0.35`}</M> of the spread (problem 12 works it through).
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>The lab opens on your own 500 test cases: twenty dots with their intervals, each forest&rsquo;s true
            accuracy as a mint green tick, the winner drawn larger, and on the right the winner scored on 500 untouched
            cases. Draw 100 test sets and read the miss rates. Then switch to a test set each, so the twenty scores are
            independent, and watch the winner&rsquo;s optimism grow and its own interval start to miss. Finally switch
            the intervals to Bonferroni: the draws stay the same and only the intervals widen.</>}
          insight={<>Over 4,000 shared 500-case test sets, some interval of the twenty misses 17.8% of the time; with a test
            set each, 65.0%, close to the formula&rsquo;s 64%. The winner&rsquo;s score sits 0.75 points above its truth
            on a shared test set and 2.33 points on separate ones, and its own 95% interval covers its truth 92.4% and
            62.9% of the time. On untouched cases its average error is 0.00 points and its interval covers 95.4% and
            94.5%. Bonferroni brings the family-wise error to 1.2% shared and 4.6% separate. The winner is the truly
            best seed only 9.3% of the time on a shared test set and 5.8% on separate ones, about the 1 in 20 of a
            lottery, because the seeds really are close to equal.</>}
        >
          <SelectionLab />
        </LabFrame>

        <p>
          Two things change with the size of the test set, and one does not. The optimism shrinks like{" "}
          <M>{String.raw`1/\sqrt n`}</M>: on separate test sets it is 4.95 points at 100 cases, 2.33 at 500 and 1.16 at
          2,000. The family-wise error does not shrink at all: 65.8%, 65.0% and 62.2%. A bigger test set makes every
          interval narrower, and every interval still misses 5% of the time. More data cannot fix a multiple-comparison
          problem; only a correction, or fewer comparisons, can.
        </p>
        <p>
          Bonferroni on a shared test set is a good deal stricter than it needs to be, 1.2% where 5% was allowed,
          because twenty strongly correlated tests behave like a handful of different ones. That strictness is safe,
          and it costs width: each interval is now 99.75%, about half as wide again as a 95% interval. When only the
          winner&rsquo;s score matters, the untouched test set is cheaper. It needs no correction, because only one
          number is computed on it.
        </p>

        <h2>Ten slices, and which to believe</h2>
        <p>
          Selection is one way to make many comparisons; auditing is another. The{" "}
          <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>page on chi-squared tests</Link> found
          that the model&rsquo;s errors depend on feature 0. A natural follow-up is to cut the feature into ten slices
          and ask which slices are worse or better than the rest, ten two-proportion z-tests. The cell does this for
          feature 0 and for feature 7, one of the world&rsquo;s pure-noise columns, where no slice can really differ.
          The slices are cut at the training rows&rsquo; deciles, chosen before the test set is looked at.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · both tabs print this">{outTwo}</CodeOutput>

        <p>
          Feature 7 produces two &ldquo;findings&rdquo; at 0.05: slices 0 and 8, with p = 0.0078 and 0.0269. In the world
          those slices are 85% and 84% accurate, like every other slice of feature 7. Both corrections reject neither.
          Repeated on 4,000 fresh test sets, the uncorrected audit of feature 7 flags at least one slice 39.1% of the
          time, near the <M>{String.raw`1 - 0.95^{10} = 40\%`}</M> of ten independent tests; Bonferroni and Holm flag one
          5.2% of the time.
        </p>
        <p>
          Feature 0 shows the cost. Its slices really do differ, from 96% accurate at one end to 73% in the middle, and
          six of the ten are more than 9 points from the rest. Uncorrected, the audit rejects three slices here and 3.46
          on average over fresh test sets; Bonferroni rejects two here and 1.09 on average; Holm two here and 1.16 on
          average, ahead of Bonferroni on 6.4% of test sets. Fifty cases per slice cannot see a 10-point gap reliably,
          and a correction that protects against false findings also hides some true ones. That is the trade, and it
          is why the number of comparisons should be decided before the data are seen, and kept small.
        </p>

        <Callout color={MINT} title="Bonferroni, Dunn, Holm, and an oil auction">
          <p style={{ marginBottom: 0 }}>
            Carlo Emilio Bonferroni published the inequalities behind the correction in 1936, in a paper on the
            probability of classes; Olive Jean Dunn turned them into the procedure for multiple comparisons among means
            in 1961, and the correction is sometimes called Bonferroni–Dunn. Sture Holm gave the step-down procedure in
            1979, with a proof that needed nothing beyond Bonferroni&rsquo;s own inequality. The winner&rsquo;s curse was
            named in 1971 by three engineers at an oil company, Edward Capen, Robert Clapp and William Campbell, who
            noticed that the firm winning an auction for a drilling lease was usually the one whose estimate of the oil
            had been most optimistic. In 1995 Yoav Benjamini and Yosef Hochberg proposed controlling a different
            quantity, the expected share of false findings among all findings, which suits screening thousands of
            tests better than the family-wise error does.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.6415, 0.0488, 0.002561"
          title="Twenty independent tests, corrected two ways"
          technique="the complement of 'no false rejection' is 'at least one'"
          given={<>Twenty independent tests of true null hypotheses. Find the family-wise error at 0.05 each, the
            family-wise error when each is run at Bonferroni&rsquo;s 0.0025, and the per-test level that makes the
            family-wise error exactly 0.05.</>}
          read={<>With independent tests, &ldquo;no false rejection&rdquo; is twenty independent events, so its
            probability is a product.</>}
          plan={<>Compute <M>{String.raw`1 - (1 - a)^{20}`}</M> for each level, then solve{" "}
            <M>{String.raw`1 - (1 - a)^{20} = 0.05`}</M> for <M>a</M>.</>}
          parts={[
            {
              title: <>Each test at 0.05</>,
              steps: [
                { do: <>All claims are true, so every rejection is a false one. A single test stays quiet with chance 0.95. All twenty stay quiet with</>, math: r`0.95^{20} = 0.3585` },
                { do: <>Otherwise there’s at least one false rejection.</>, math: r`1 - 0.3585 = 0.6415` },
              ],
              so: <>0.6415</>,
            },
            {
              title: <>With Bonferroni</>,
              steps: [
                { do: <>Now each test is run at <M>{r`\tfrac{0.05}{20} = 0.0025`}</M>.</>, math: r`1 - 0.9975^{20} = 0.0488` },
              ],
              so: <>0.0488, just below 0.05</>,
            },
            {
              title: <>The level that gives exactly 0.05</>,
              steps: [
                { do: <>Call it <M>{r`a`}</M>, and write down the equation.</>, math: r`1 - (1 - a)^{20} = 0.05` },
                { do: <>Bring the power to one side.</>, math: r`(1 - a)^{20} = 0.95` },
                { do: <>Take the 20th root.</>, math: r`a = 1 - 0.95^{1/20} = 0.002561` },
              ],
              so: <>0.002561</>,
            },
          ]}
          answer={<>0.6415 uncorrected; 0.0488 with Bonferroni; an exact per-test level of 0.002561.</>}
          check={<>The union bound says <M>{String.raw`20 \times 0.0025 = 0.05`}</M>; the exact 0.0488 is below it by the
            chance of two or more rejections, about <M>{String.raw`\binom{20}{2}0.0025^2 = 0.0012`}</M>.</>}
          trap={<>Concluding that Bonferroni is always this close to exact. On correlated tests, like twenty forests
            on one test set, the real family-wise error was 1.2%, not 4.9%.</>}
        />

        <Worked
          n={2}
          verify="2, 3, 0.036"
          title="Where Holm gains on Bonferroni"
          technique="each rejection removes a hypothesis that could have been true, so the next threshold loosens"
          given={<>Five candidate changes are each tested against the shipped model, giving p = 0.003, 0.009, 0.012, 0.04
            and 0.30. How many does Bonferroni reject at 0.05, how many does Holm, and what is Holm&rsquo;s adjusted
            p-value for the third smallest?</>}
          read={<>Bonferroni uses one threshold, <M>{String.raw`0.05/5`}</M>. Holm uses <M>{String.raw`0.05/5, 0.05/4, 0.05/3, \dots`}</M>{" "}
            in order, stopping at the first failure.</>}
          plan={<>Walk the sorted list. The adjusted value is the running maximum of <M>{String.raw`(m - i + 1)p_{(i)}`}</M>.</>}
          parts={[
            {
              title: <>Bonferroni</>,
              steps: [
                { do: <>With five tests, every p-value has to be at most <M>{r`\tfrac{0.05}{5} = 0.01`}</M>.</>, math: r`0.003 \le 0.01, \qquad 0.009 \le 0.01, \qquad 0.012 > 0.01` },
              ],
              so: <>2 rejections</>,
            },
            {
              title: <>Holm</>,
              steps: [
                { do: <>Go up from the smallest p-value. The threshold gets looser with every step: divide by 5, then by 4, then by 3, and so on. Stop at the first one that fails.</>, math: r`\begin{aligned}0.003 &\le \tfrac{0.05}{5} = 0.0100 \quad\text{rejected}\\ 0.009 &\le \tfrac{0.05}{4} = 0.0125 \quad\text{rejected}\\ 0.012 &\le \tfrac{0.05}{3} = 0.0167 \quad\text{rejected}\\ 0.04 &> \tfrac{0.05}{2} = 0.0250 \quad\text{stop}\end{aligned}` },
              ],
              so: <>3 rejections</>,
            },
            {
              title: <>The adjusted p-value for the third</>,
              steps: [
                { do: <>Multiply each p-value by its own number instead of dividing the 0.05. Take the largest up to the third, since Holm has to pass all of them first.</>, math: r`\max(5 \cdot 0.003, \; 4 \cdot 0.009, \; 3 \cdot 0.012) = \max(0.015, \; 0.036, \; 0.036) = 0.036` },
              ],
              so: <>0.036</>,
            },
          ]}
          answer={<>Bonferroni 2, Holm 3; Holm&rsquo;s adjusted p-value for the third is 0.036.</>}
          check={<>The fourth, 0.04, would have passed at an uncorrected 0.05, but its Holm threshold is{" "}
            <M>{String.raw`0.05/2 = 0.025`}</M> and it fails; its adjusted value is <M>{String.raw`\max(0.036, 2 \times 0.04) = 0.08`}</M>.</>}
          trap={<>Skipping a failure and continuing up the list. Holm stops at the first p-value above its threshold,
            even if a later one would pass its own.</>}
        />

        <Worked
          n={3}
          verify="0.01293, 2.414, 0.836"
          title="How big is the winner's curse?"
          technique="the best of m scores is the truth plus the noise's maximum; only the unshared noise can be selected"
          given={<>Twenty forests of true accuracy 0.908 are scored on 500 cases each. Using the normal approximation,
            find the standard error of one score and the winner&rsquo;s average optimism, in points, when each has its
            own test set and when they share one with score correlation 0.88. The expected maximum of 20 independent
            standard normals is 1.8675.</>}
          read={<>Each score is <M>{String.raw`0.908 + \sigma X_i`}</M>. The winner&rsquo;s score is{" "}
            <M>{String.raw`0.908 + \sigma \max X_i`}</M>.</>}
          plan={<>For correlated scores write <M>{String.raw`X_i = \sqrt\rho\, Z_0 + \sqrt{1 - \rho}\, Z_i`}</M>; the maximum
            is <M>{String.raw`\sqrt\rho\, Z_0 + \sqrt{1 - \rho}\max Z_i`}</M>, and <M>{String.raw`Z_0`}</M> has mean 0.</>}
          parts={[
            {
              title: <>The standard error of one score</>,
              steps: [
                { do: <>Each score is a share of 500 cases.</>, math: r`\sqrt{\frac{0.908 \cdot 0.092}{500}} = 0.01293` },
              ],
              so: <>0.01293, so about 1.29 points</>,
            },
            {
              title: <>With separate test sets</>,
              steps: [
                { do: <>The best of 20 standard normals lies 1.8675 above the mean, on average. One standard error is 1.293 points.</>, math: r`1.8675 \cdot 1.293 = 2.41` },
              ],
              so: <>2.41 points too good</>,
            },
            {
              title: <>With one shared test set</>,
              steps: [
                { do: <>Now a part of the noise is the same for all twenty, and it doesn’t help anybody win. With the correlation 0.88, only this part of the spread is each forest’s own:</>, math: r`\sqrt{1 - 0.88} = 0.346` },
                { do: <>So the advantage of the winner shrinks by that factor.</>, math: r`0.346 \cdot 2.414 = 0.836` },
              ],
              so: <>0.84 points too good</>,
            },
          ]}
          answer={<><M>{String.raw`\sigma = 0.0129`}</M>; the winner overstates by 2.41 points on separate test sets and 0.84
            on a shared one.</>}
          check={<>The lab measured 2.33 and 0.75. The exact binomial gives 2.33 for the separate case: near an accuracy
            of 0.9 the binomial&rsquo;s upper tail is shorter than the normal&rsquo;s, so the best score climbs a little
            less.</>}
          trap={<>Expecting a shared test set to remove the curse. It cuts it to about a third here, and the common noise
            it leaves is still there in every score, best and worst alike.</>}
        />

        <Worked
          n={4}
          verify="0.0240, 0.0371, 0.8809, 0.9551"
          title="An interval for the winner that survives the choosing"
          technique="simultaneous intervals cover every member at once, so they cover whichever one is picked"
          given={<>Seed 14 won with 0.918 on your 500 cases. Using <M>{String.raw`\hat p \pm z\sqrt{\hat p(1 - \hat p)/n}`}</M>,
            find the half-width with <M>{String.raw`z = 1.96`}</M>, the half-width with Bonferroni&rsquo;s{" "}
            <M>{String.raw`z = 3.023`}</M> for twenty intervals, and the Bonferroni interval.</>}
          read={<>The plain interval is a promise about one forest named in advance, not about the best of twenty.</>}
          plan={<>If all twenty Bonferroni intervals cover together with probability at least 95%, the winner&rsquo;s
            interval covers at least that often, whatever rule picked it.</>}
          parts={[
            {
              title: <>The plain half-width</>,
              steps: [
                { do: <>Find the standard error first.</>, math: r`\sqrt{\frac{0.918 \cdot 0.082}{500}} = 0.01227` },
                { do: <>Multiply by 1.96.</>, math: r`1.96 \cdot 0.01227 = 0.0240` },
              ],
              so: <>0.0240. It would be right for a forest that you chose before the test.</>,
            },
            {
              title: <>The half-width with Bonferroni</>,
              steps: [
                { do: <>Multiply by 3.023 instead.</>, math: r`3.023 \cdot 0.01227 = 0.0371` },
              ],
              so: <>0.0371</>,
            },
            {
              title: <>The interval</>,
              steps: [
                { do: <>Take it away from the score, and add it.</>, math: r`0.918 - 0.0371 = 0.8809, \qquad 0.918 + 0.0371 = 0.9551` },
              ],
              so: <>From 0.8809 to 0.9551</>,
            },
          ]}
          answer={<>Half-widths 0.0240 and 0.0371; the Bonferroni interval runs from 0.8809 to 0.9551.</>}
          check={<>The plain interval, 0.894 to 0.942, also contains 0.908 this time. Over the lab&rsquo;s shared test
            sets the plain interval of the winner covered 92.4%, the Bonferroni one 99.7%.</>}
          trap={<>Treating the corrected interval as the cure. It is honest but half as wide again; 500 untouched cases
            would give a plain-width interval with no correction at all.</>}
        />

        <Practice
          problems={UNION_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. The family level is <M>{String.raw`\alpha = 0.05`}</M> unless a problem says
            otherwise; Bonferroni rejects <M>{String.raw`p \le \alpha/m`}</M>; Holm compares the <M>i</M>-th smallest
            p-value with <M>{String.raw`\alpha/(m - i + 1)`}</M> and stops at the first failure. The expected maximum of{" "}
            <M>m</M> independent standard normals is 0.5642 for <M>{String.raw`m = 2`}</M>, 1.5388 for 10 and 1.8675 for
            20. The third band has progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Count the different tests, not the tests.</strong> The family-wise error depends on how many
            independent chances there are to err; Bonferroni divides by the number of tests, which is why it is
            conservative when they are correlated.
          </li>
          <li>
            <strong>Only differences can be selected.</strong> Splitting each score into a shared part and its own part
            shows that the maximum inherits only the own part&rsquo;s spread.
          </li>
          <li>
            <strong>A step-down procedure spends its budget as it goes.</strong> Once a hypothesis is rejected, fewer
            remain that could be true, so the next one can be held to a looser threshold.
          </li>
          <li>
            <strong>Precision costs the square.</strong> The optimism falls like <M>{String.raw`1/\sqrt n`}</M>, so halving
            it takes four times the cases.
          </li>
        </ul>

        <Proof title="why Bonferroni and Holm hold their level, and why the winner is optimistic">
          <p>
            <strong>Bonferroni.</strong> Let <M>{String.raw`I_0`}</M> be the set of true null hypotheses, with{" "}
            <M>{String.raw`m_0 \le m`}</M> members, and <M>{String.raw`A_i`}</M> the event that <M>{String.raw`H_i`}</M> is
            rejected. For any events, <M>{String.raw`P(\bigcup A_i) \le \sum P(A_i)`}</M>, so
          </p>
          <MathBlock>{String.raw`\text{FWER} = P\Big(\bigcup_{i \in I_0} \{p_i \le \alpha/m\}\Big) \le \sum_{i \in I_0} P(p_i \le \alpha/m) \le m_0 \cdot \frac{\alpha}{m} \le \alpha.`}</MathBlock>
          <p>
            Nothing about the dependence between the tests was used. The bound is nearly tight when the tests are
            independent and the level is small, and loose when the tests are correlated: twenty copies of one test reach
            only <M>{String.raw`\alpha/20`}</M>.
          </p>
          <p>
            <strong>Holm.</strong> Suppose Holm rejects at least one true null, and let <M>{String.raw`H_{(i)}`}</M> be the
            first true null it rejects. Every hypothesis rejected before it is false, and at most{" "}
            <M>{String.raw`m - m_0`}</M> hypotheses are false, so <M>{String.raw`i - 1 \le m - m_0`}</M>, that is{" "}
            <M>{String.raw`m - i + 1 \ge m_0`}</M>. Rejecting it required{" "}
            <M>{String.raw`p_{(i)} \le \alpha/(m - i + 1) \le \alpha/m_0`}</M>. So some true null has{" "}
            <M>{String.raw`p \le \alpha/m_0`}</M>, and
          </p>
          <MathBlock>{String.raw`\text{FWER} \le P\Big(\min_{i \in I_0} p_i \le \frac{\alpha}{m_0}\Big) \le m_0 \cdot \frac{\alpha}{m_0} = \alpha,`}</MathBlock>
          <p>
            again by the union bound and with no assumption about dependence. Holm&rsquo;s first threshold equals
            Bonferroni&rsquo;s and the later ones are looser, so it rejects every hypothesis Bonferroni rejects.
          </p>
          <p>
            <strong>The winner&rsquo;s curse.</strong> Let <M>{String.raw`\hat\theta_1, \dots, \hat\theta_m`}</M> be unbiased
            estimates of <M>{String.raw`\theta_1, \dots, \theta_m`}</M>, let <M>{String.raw`i^*`}</M> index the largest{" "}
            <M>{String.raw`\theta`}</M>, and let <M>W</M> index the largest estimate. Then{" "}
            <M>{String.raw`\hat\theta_W \ge \hat\theta_{i^*}`}</M> on every test set, and{" "}
            <M>{String.raw`\theta_W \le \theta_{i^*}`}</M> always, so
          </p>
          <MathBlock>{String.raw`E[\hat\theta_W] \ge E[\hat\theta_{i^*}] = \theta_{i^*} \ge E[\theta_W], \qquad E[\hat\theta_W - \theta_W] \ge 0.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The inequality is strict whenever the noise can change which estimate is largest. A fresh estimate{" "}
            <M>{String.raw`\hat\theta'_W`}</M> from cases independent of those that chose <M>W</M> has{" "}
            <M>{String.raw`E[\hat\theta'_W \mid W] = \theta_W`}</M>, so it is unbiased. For <M>m</M> equally good
            configurations with equicorrelated normal scores, writing{" "}
            <M>{String.raw`X_i = \sqrt\rho\, Z_0 + \sqrt{1 - \rho}\, Z_i`}</M> with independent standard normals gives{" "}
            <M>{String.raw`\max_i X_i = \sqrt\rho\, Z_0 + \sqrt{1 - \rho}\,\max_i Z_i`}</M>, so the optimism is{" "}
            <M>{String.raw`\sigma\sqrt{1 - \rho}\; E[\max_i Z_i]`}</M>.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            This chapter has collected a test for every situation: one test set or folds, accuracy or a score with no
            formula, one comparison or many. The last page puts them together as a decision guide, which question you
            are asking, what you have, and which test answers it, with a checklist for reporting a model&rsquo;s score
            and the track&rsquo;s closing quiz.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The logic of a test", href: "/learn/statistical-inference/the-logic-of-a-test" },
            { label: "What 95% means", href: "/learn/statistical-inference/what-95-means" },
            { label: "Chi-squared tests", href: "/learn/statistical-inference/chi-squared-tests" },
            { label: "Power and sample size", href: "/learn/statistical-inference/power-and-sample-size" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/when-there-is-no-formula", label: "When there is no formula" }}
          next={{ href: "/learn/statistical-inference/which-test", label: "Which test, and the checklist" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from sklearn.ensemble import RandomForestClassifier

# twenty forests from one recipe: default settings, only the seed differs
forests = [RandomForestClassifier(random_state=s).fit(X_train, y_train) for s in range(20)]
yt = y_world[test]
score = np.array([np.mean(f.predict(X_world[test]) == yt) for f in forests])
print("your test set, seeds 0 to 19:")
for row in score.reshape(4, 5):
    print("   " + "   ".join(f"{v:.3f}" for v in row))
best = int(score.argmax())                    # the first of any ties
print(f"best: seed {best} at {score[best]:.3f}   worst: {score.min():.3f}   average of the twenty: {score.mean():.4f}")

# 500 more cases from the world, none of them used in choosing the winner
rest = np.setdiff1d(np.arange(N), test)
fresh = np.random.default_rng(1).choice(rest, size=500, replace=False)
print(f"seed {best} on 500 untouched cases: {np.mean(forests[best].predict(X_world[fresh]) == y_world[fresh]):.3f}")
print(f"seed {best} on the whole world:     {np.mean(forests[best].predict(X_world) == y_world):.4f}")`;

const codeOneLib = `from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GridSearchCV, PredefinedSplit

# a grid search whose one "fold" is your test set: train on the 2,000 training rows, score on the 500
Xs = np.vstack([X_train, X_world[test]])
ys = np.concatenate([y_train, y_world[test]])
split = PredefinedSplit(np.r_[np.full(2000, -1), np.zeros(500)])   # -1: always in training
search = GridSearchCV(RandomForestClassifier(), {"random_state": list(range(20))}, cv=split, refit=False).fit(Xs, ys)
score = search.cv_results_["mean_test_score"]
print("your test set, seeds 0 to 19:")
for row in score.reshape(4, 5):
    print("   " + "   ".join(f"{v:.3f}" for v in row))
best = search.best_params_["random_state"]
print(f"best: seed {best} at {search.best_score_:.3f}   worst: {score.min():.3f}   average of the twenty: {score.mean():.4f}")

winner = RandomForestClassifier(random_state=best).fit(X_train, y_train)
rest = np.setdiff1d(np.arange(N), test)
fresh = np.random.default_rng(1).choice(rest, size=500, replace=False)
print(f"seed {best} on 500 untouched cases: {winner.score(X_world[fresh], y_world[fresh]):.3f}")
print(f"seed {best} on the whole world:     {winner.score(X_world, y_world):.4f}")`;

const outOne = `your test set, seeds 0 to 19:
   0.910   0.908   0.910   0.908   0.908
   0.908   0.902   0.910   0.906   0.904
   0.904   0.904   0.900   0.906   0.918
   0.908   0.910   0.908   0.910   0.894
best: seed 14 at 0.918   worst: 0.894   average of the twenty: 0.9068
seed 14 on 500 untouched cases: 0.900
seed 14 on the whole world:     0.9080`;

const codeTwo = `from scipy.stats import norm

r = right[test]                                   # True where the model is right, on your 500 cases

def audit(f):
    "Ten slices of feature f, cut at the training rows' deciles: is the model's accuracy on a slice unlike the rest?"
    edges = np.quantile(X_train[:, f], np.linspace(0, 1, 11)[1:-1])
    s = np.searchsorted(edges, X_world[test, f])  # which slice each test case falls in
    p = np.empty(10)
    for k in range(10):
        a, b = r[s == k], r[s != k]
        pool = r.mean()
        z = (a.mean() - b.mean()) / np.sqrt(pool * (1 - pool) * (1 / a.size + 1 / b.size))
        p[k] = 2 * norm.sf(abs(z))                 # the two-proportion z-test, slice against the rest
    s_world = np.searchsorted(edges, X_world[:, f])
    return p, np.array([right[s_world == k].mean() for k in range(10)]), np.bincount(s, minlength=10)

def holm(p, alpha=0.05):
    keep = np.zeros(p.size, bool)
    for i, j in enumerate(np.argsort(p)):           # smallest p first, against alpha/m, alpha/(m - 1), ...
        if p[j] > alpha / (p.size - i):
            break                                   # the first failure stops the procedure
        keep[j] = True
    return keep

for f in (0, 7):
    p, world, size = audit(f)
    print(f"feature {f}   test cases per slice " + " ".join(f"{v:>4d}" for v in size))
    print("  world accuracy " + " ".join(f"{v:.2f}" for v in world))
    print("  p-values       " + " ".join(f"{v:.4f}"[1:] for v in p))
    print(f"  slices rejected: at 0.05 each {np.sum(p <= 0.05)},  Bonferroni (0.005 each) {np.sum(p <= 0.05 / 10)},"
          f"  Holm {holm(p).sum()}")`;

const codeTwoLib = `from statsmodels.stats.proportion import proportions_ztest
from statsmodels.stats.multitest import multipletests

r = right[test]
for f in (0, 7):
    edges = np.quantile(X_train[:, f], np.linspace(0, 1, 11)[1:-1])
    s, s_world = np.searchsorted(edges, X_world[test, f]), np.searchsorted(edges, X_world[:, f])
    size = np.bincount(s, minlength=10)
    p = np.array([proportions_ztest([r[s == k].sum(), r[s != k].sum()], [size[k], 500 - size[k]])[1] for k in range(10)])
    print(f"feature {f}   test cases per slice " + " ".join(f"{v:>4d}" for v in size))
    print("  world accuracy " + " ".join(f"{right[s_world == k].mean():.2f}" for k in range(10)))
    print("  p-values       " + " ".join(f"{v:.4f}"[1:] for v in p))
    bon, holm = (multipletests(p, alpha=0.05, method=m)[0] for m in ("bonferroni", "holm"))
    print(f"  slices rejected: at 0.05 each {np.sum(p <= 0.05)},  Bonferroni (0.005 each) {bon.sum()},  Holm {holm.sum()}")`;

const outTwo = `feature 0   test cases per slice   48   42   48   42   57   59   60   53   56   35
  world accuracy 0.96 0.93 0.89 0.82 0.75 0.73 0.75 0.81 0.87 0.93
  p-values       .0008 .1510 .8583 .1266 .0032 .0409 .2138 .9004 .0706 .1458
  slices rejected: at 0.05 each 3,  Bonferroni (0.005 each) 2,  Holm 2
feature 7   test cases per slice   56   50   62   57   49   45   38   42   48   53
  world accuracy 0.85 0.84 0.84 0.85 0.84 0.84 0.85 0.84 0.84 0.84
  p-values       .0078 .4811 .4957 .1363 .3000 .4308 .2336 .7969 .0269 .5236
  slices rejected: at 0.05 each 2,  Bonferroni (0.005 each) 0,  Holm 0`;
