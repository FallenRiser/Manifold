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
import StudentTLab from "@/components/labs/StudentTLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { STUDENT_PROBLEMS } from "@/content/inference/studentt";

const r = String.raw;
export const metadata = {
  title: "Student's t — Manifold",
  description:
    "Divide by an estimated spread instead of a known one and the standard normal becomes Student's t: heavier tails, a bigger multiplier, and the right answer for a handful of scores. With five test-set scores the usual 1.96 interval covers the truth 88% of the time and the t interval 95%; with the long-tailed losses neither does. Four worked examples, then thirteen problems with complete solutions.",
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
  textAlign: "right", padding: "6px 0 6px 18px", color: "var(--muted)", fontWeight: 500,
  borderBottom: "1px solid var(--border-strong)", whiteSpace: "nowrap",
};
const td: React.CSSProperties = {
  textAlign: "right", padding: "5px 0 5px 18px", color: "var(--ink)", borderBottom: "1px solid var(--border)",
  fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
};
// t quantiles, scipy.stats.t.ppf to three places; the last row is the standard normal
const T_TABLE: [string, string, string, string, string, string][] = [
  ["1", "3.078", "6.314", "12.706", "31.821", "63.657"],
  ["2", "1.886", "2.920", "4.303", "6.965", "9.925"],
  ["3", "1.638", "2.353", "3.182", "4.541", "5.841"],
  ["4", "1.533", "2.132", "2.776", "3.747", "4.604"],
  ["5", "1.476", "2.015", "2.571", "3.365", "4.032"],
  ["6", "1.440", "1.943", "2.447", "3.143", "3.707"],
  ["7", "1.415", "1.895", "2.365", "2.998", "3.499"],
  ["8", "1.397", "1.860", "2.306", "2.896", "3.355"],
  ["9", "1.383", "1.833", "2.262", "2.821", "3.250"],
  ["10", "1.372", "1.812", "2.228", "2.764", "3.169"],
  ["11", "1.363", "1.796", "2.201", "2.718", "3.106"],
  ["12", "1.356", "1.782", "2.179", "2.681", "3.055"],
  ["15", "1.341", "1.753", "2.131", "2.602", "2.947"],
  ["19", "1.328", "1.729", "2.093", "2.539", "2.861"],
  ["24", "1.318", "1.711", "2.064", "2.492", "2.797"],
  ["29", "1.311", "1.699", "2.045", "2.462", "2.756"],
  ["49", "1.299", "1.677", "2.010", "2.405", "2.680"],
  ["99", "1.290", "1.660", "1.984", "2.365", "2.626"],
  ["∞", "1.282", "1.645", "1.960", "2.326", "2.576"],
];

export default function StudentsTPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Student&rsquo;s t</>}
        intro={<>Five fold scores, ten seeds, three test sets: the spread you divide by comes from the same handful of
          numbers as the mean. On the last page, <M>{String.raw`s^2`}</M> from five values typically missed the true{" "}
          <M>{String.raw`\sigma^2`}</M> by 70% of it, and dividing by a number that noisy makes large ratios far more common
          than the normal allows. For normal data, one distribution accounts for that exactly. It is the reason a 95% interval
          from five scores needs 2.776 where you would reach for 1.96.</>}
      />

      <div className="lesson">
        <h2>Divide by s instead of σ</h2>
        <p>
          Take a normal sample of <M>n</M> values with mean <M>{String.raw`\mu`}</M>. On the{" "}
          <Link href="/learn/statistical-inference/the-standard-normal" style={link}>standard-normal page</Link>,{" "}
          <M>{String.raw`Z = (\bar x - \mu)/(\sigma/\sqrt n)`}</M> was standard normal. Put <M>s</M> where{" "}
          <M>{String.raw`\sigma`}</M> was:
        </p>
        <MathBlock>{String.raw`T = \frac{\bar x - \mu}{s/\sqrt n} = \frac{Z}{s/\sigma} = \frac{Z}{\sqrt{V/(n-1)}}, \qquad V = \frac{(n-1)s^2}{\sigma^2} \sim \chi^2_{n-1}.`}</MathBlock>
        <p>
          The <Link href="/learn/statistical-inference/the-chi-squared-distribution" style={link}>last page</Link> showed
          that <M>V</M> is chi-squared and independent of <M>{String.raw`\bar x`}</M>, so <M>T</M> is a standard normal
          divided by the square root of an independent chi-squared over its degrees of freedom. With <M>k</M> degrees of
          freedom, that ratio has <strong>Student&rsquo;s t distribution</strong>, <M>{String.raw`t_k`}</M>. The cell
          builds it from exactly that recipe, 100,000 times for each <M>k</M>, and counts how often it lands beyond the
          normal&rsquo;s 95% cutoffs, ±1.96:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeBuild} withLibrary={codeBuildLib} />
        <CodeOutput label="output · both tabs print this">{outBuild}</CodeOutput>

        <p>
          With one degree of freedom, 30% of the ratios land beyond ±1.96, six times the normal&rsquo;s 5%. With 4 it is
          12%, with 29 it is 6%, and with 99 it is 5.3%. The 97.5% point, which is the multiplier a 95% interval needs,
          falls from 12.706 through 2.776 and 2.045 to 1.984, closing in on the normal&rsquo;s 1.960. And beyond each
          point lie 5% of the ratios, at every <M>k</M>: the t table is exact for ratios built this way.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            If <M>{String.raw`Z \sim N(0, 1)`}</M> and <M>{String.raw`V \sim \chi^2_k`}</M> are independent, then{" "}
            <M>{String.raw`T = Z/\sqrt{V/k}`}</M> has <strong>Student&rsquo;s t distribution with k degrees of
            freedom</strong>, <M>{String.raw`T \sim t_k`}</M>, with density
          </p>
          <MathBlock>{String.raw`f_k(t) = \frac{\Gamma\big(\frac{k+1}{2}\big)}{\sqrt{k\pi}\,\Gamma\big(\frac k2\big)}\left(1 + \frac{t^2}{k}\right)^{-(k+1)/2}.`}</MathBlock>
          <p>
            It is symmetric about 0, with <M>{String.raw`\operatorname{Var} T = k/(k-2)`}</M> for <M>{String.raw`k > 2`}</M>,
            and as <M>{String.raw`k \to \infty`}</M> it becomes the standard normal. For a sample of <M>n</M> independent
            values from a <strong>normal</strong> distribution with mean <M>{String.raw`\mu`}</M>,
          </p>
          <MathBlock>{String.raw`\frac{\bar x - \mu}{s/\sqrt n} \sim t_{n-1},`}</MathBlock>
          <p>
            so with <M>{String.raw`t_{n-1,\,u}`}</M> the <M>u</M>-quantile, a 95% interval for <M>{String.raw`\mu`}</M> is{" "}
            <M>{String.raw`\bar x \pm t_{n-1,\,0.975}\, s/\sqrt n`}</M>.
          </p>
        </div>

        <p>
          The quantiles the problems use, by degrees of freedom <M>k</M>; the last row, <M>{String.raw`k = \infty`}</M>, is
          the standard normal:
        </p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}><M>k</M></th>
                <th style={th}>90%</th>
                <th style={th}>95%</th>
                <th style={th}>97.5%</th>
                <th style={th}>99%</th>
                <th style={th}>99.5%</th>
              </tr>
            </thead>
            <tbody>
              {T_TABLE.map(([k, a, b, c, d, e]) => (
                <tr key={k}>
                  <td style={{ ...td, textAlign: "left", paddingLeft: 0, color: "var(--muted)" }}>{k}</td>
                  <td style={td}>{a}</td>
                  <td style={td}>{b}</td>
                  <td style={td}>{c}</td>
                  <td style={td}>{d}</td>
                  <td style={td}>{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Why dividing by s fattens the tails</h2>
        <p>
          Fix <M>V</M> and <M>T</M> is just a normal variable with standard deviation <M>{String.raw`\sqrt{k/V}`}</M>. When{" "}
          <M>V</M> happens to be small, which is when <M>s</M> came out small, <M>T</M> is a wide normal; when <M>V</M>{" "}
          is large, a narrow one. Averaged over <M>V</M>, a mixture of normals of different widths puts more weight in the
          tails, and at the very centre, than a single normal with the same variance. With five values, <M>s</M> is below half of{" "}
          <M>{String.raw`\sigma`}</M> in about one sample in eleven (<M>{String.raw`P(\chi^2_4 < 1) = 0.090`}</M>), and in
          those samples <M>T</M> is more than twice the z-score it replaces.
        </p>
        <p>
          The density says the same thing. <M>{String.raw`(1 + t^2/k)^{-(k+1)/2}`}</M> falls like a power of <M>t</M>,
          while the normal&rsquo;s <M>{String.raw`e^{-t^2/2}`}</M> falls faster than any power. At <M>{String.raw`t = 3`}</M>{" "}
          the <M>{String.raw`t_4`}</M> density is 4.4 times the normal&rsquo;s (problem 4). As <M>k</M> grows,{" "}
          <M>{String.raw`V/k`}</M> settles on 1 by the law of large numbers, <M>s</M> becomes as good as{" "}
          <M>{String.raw`\sigma`}</M>, and <M>T</M> turns into <M>Z</M>.
        </p>

        <h2>Five scores, one interval</h2>
        <p>
          This is where model evaluation meets the t distribution. You have <M>n</M> scores, from <M>n</M> test sets,{" "}
          <M>n</M> seeds or <M>n</M> folds, and you want an interval for their true mean. Its standard error is{" "}
          <M>{String.raw`s/\sqrt n`}</M>, with <M>s</M> computed from the same <M>n</M> scores, so the honest multiplier is{" "}
          <M>{String.raw`t_{n-1,\,0.975}`}</M>, not 1.96. The next cell measures what 1.96 costs. It draws 20,000 groups
          of <M>n</M> fresh test sets of 100 cases from the world, scores the model on each, and checks both intervals
          against the true accuracy, 0.84293. Then it does the same with single cases&rsquo; losses, whose true mean is
          0.4033 and whose skew is 3.96.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Five test sets of 100 cases give five scores. The interval{" "}
            <M>{String.raw`\bar x \pm 1.96\,s/\sqrt5`}</M> is meant to contain the true accuracy 95% of the time. How often
            does it?</>}
          options={["About 95%", "About 92%", "About 88%", "About 80%"]}
          nudge="Locked in. The scores rows of the cell below answer it, and the lab shows every size."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeCover} />
        <CodeOutput>{outCover}</CodeOutput>

        <p>
          For the scores, 1.96 delivers 81% with three test sets, 88% with five, 92% with ten and 94% with thirty. The t
          interval delivers 95% at every size. Each score averages 100 cases, which makes it close enough to normal for the
          t table to be right in practice. Its misses lean slightly one way, 2.0&ndash;2.3% too low against 2.6&ndash;3.0%
          too high, because accuracies near 0.84 have a slightly longer tail on the low side: a faint mirror image of what
          the losses do.
        </p>
        <p>
          The losses are another story. At five losses, t lifts the coverage from 70% to 77% and no further, and almost
          every miss is on the same side: 22.6% of the intervals lie wholly below the true mean, 0.06% wholly above it. Five
          losses usually include none of the rare large ones, so the sample mean comes out too low and <M>s</M> too small{" "}
          <em>together</em>, and the interval sits confidently below the truth. The derivation of t needs{" "}
          <M>{String.raw`\bar x`}</M> and <M>s</M> to be independent, and only normal data guarantee that. Unlike the
          variance interval on the last page, this one does recover as <M>n</M> grows, through the central limit theorem,
          but slowly: 87% at 30 losses, 92% at 100, and 95% only at 1,000.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>On test-set scores, ask for the 95% interval and step <M>k</M> from 1 to 99. Watch the t cutoffs close
            in on the dotted ±1.96 lines while the 1.96 interval&rsquo;s coverage climbs. Then switch to the losses, and
            to <M>{String.raw`P(|T| > c)`}</M> to set the simulated tails against the t and normal curves.</>}
          insight={<>The noise feature and the scores sit on the t curve at every <M>k</M>. The 1.96 interval covers 70%
            of the time at <M>{String.raw`k = 1`}</M>, 81% at 2 and 88% at 4, while the t interval holds 95%. The one
            exception is two scores: 7.6% of pairs of test-set scores tie exactly, which leaves an interval with no width,
            and t covers 92%. The losses pile up far to the left. At <M>{String.raw`k = 4`}</M>, 8.9% of their samples have{" "}
            <M>T</M> below <M>{String.raw`-6`}</M>, and 22.6% of t intervals lie wholly below the truth.</>}
        >
          <StudentTLab />
        </LabFrame>

        <h2>Seeds, test sets and folds</h2>
        <p>
          The t interval assumes the <M>n</M> scores are independent draws from one normal distribution, and what it covers
          depends on where they came from. Independent test sets, as in the cell, give an interval for the true accuracy.
          Seeds scored on one test set give an interval for the average over seeds <em>on that test set</em>; that test
          set&rsquo;s own luck is a separate question, which the next chapter takes up. Two scores give a multiplier of
          12.7 and three give 4.3, so a decision that rests on a couple of runs rests on very little.
        </p>
        <p>
          Fold scores are the common case and the awkward one. The folds&rsquo; training sets overlap, so their scores
          are positively correlated, and <M>{String.raw`s/\sqrt n`}</M> understates the real standard error. Even with t in
          place of 1.96, a correlation of 0.1 between ten fold scores brings a nominal 95% down to 85% (problem 13). The t
          table is the least a handful of scores needs, not the whole fix; the page on comparing across folds finishes the
          job.
        </p>

        <Callout color={MINT} title="A brewer's small samples">
          <p style={{ marginBottom: 0 }}>
            William Sealy Gosset worked this distribution out at the Guinness brewery in Dublin, where experiments on barley
            and hops came in small numbers and the large-sample rule of the day was too confident for them. Guinness let
            him publish only under a pen name, so the 1908 paper is signed &ldquo;Student&rdquo;. Ronald Fisher later
            recast it as a standard normal over the root of a chi-squared, the form used here, and gave the degrees of
            freedom their name. Five seeds of a model are the same problem.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Quantiles come from the table above. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.8464, 0.0120, 0.8315, 0.8613"
          title="Five seeds, one interval"
          technique="x̄ ± tₙ₋₁,₀.₉₇₅ · s/√n, with s from the n − 1 formula"
          given={<>Five training seeds, scored on the same test set, give accuracies 0.842, 0.861, 0.829, 0.853 and 0.847.
            Give a 95% interval for the average score over seeds.</>}
          read={<>An interval for a mean when the spread has to be estimated from the same five numbers. It is about
            seeds on this test set; the test set&rsquo;s own sampling noise is not part of it.</>}
          plan={<>Mean, then <M>s</M> with the <M>{String.raw`n-1`}</M> divisor, then the standard error{" "}
            <M>{String.raw`s/\sqrt5`}</M>, and the multiplier <M>{String.raw`t_{4,\,0.975} = 2.776`}</M>.</>}
          steps={[
            { do: <>Find the mean of the five scores.</>, math: r`\bar x = \frac{0.842 + 0.861 + 0.829 + 0.853 + 0.847}{5} = \frac{4.232}{5} = 0.8464` },
            { do: <>Write down their distances from it.</>, math: r`-0.0044, \; 0.0146, \; -0.0174, \; 0.0066, \; 0.0006` },
            { do: <>Square them, add, and divide by 4 (one less than the number of scores).</>, math: r`s^2 = \frac{0.0005792}{4} = 0.0001448, \qquad s = 0.01203` },
            { do: <>The standard error of the mean:</>, math: r`\frac{0.01203}{\sqrt5} = 0.00538` },
            { do: <>With five scores there are 4 degrees of freedom, and the multiplier is 2.776.</>, math: r`2.776 \cdot 0.00538 = 0.0149` },
            { do: <>Take it away from the mean, and add it.</>, math: r`0.8464 - 0.0149 = 0.8315, \qquad 0.8464 + 0.0149 = 0.8613` },
          ]}
          answer={<>The average over seeds lies between 0.8315 and 0.8613, with 95% confidence.</>}
          check={<>The half-width is <M>{String.raw`2.776/\sqrt5 = 1.24`}</M> times <M>s</M>: with five scores, the mean is
            pinned down only to about one seed&rsquo;s worth of spread.</>}
          trap={<>Using 1.96. It gives 0.8359 to 0.8569, which looks tidier and covers the truth 88% of the time, not 95%
            (the next example).</>}
        />

        <Worked
          n={2}
          verify="1.42, 0.8784"
          title="What 1.96 costs with five scores"
          technique="the real coverage of x̄ ± c · s/√n is P(|tₙ₋₁| ≤ c)"
          given={<>With five normal scores, someone uses <M>{String.raw`\bar x \pm 1.96\,s/\sqrt5`}</M>. How often does it
            contain the true mean? How much wider is the t interval?</>}
          read={<>A coverage question. The interval contains <M>{String.raw`\mu`}</M> exactly when{" "}
            <M>{String.raw`|\bar x - \mu|/(s/\sqrt5) \le 1.96`}</M>, and that ratio is <M>{String.raw`t_4`}</M>.</>}
          plan={<>Read <M>{String.raw`P(|t_4| > 1.96)`}</M> off the first cell&rsquo;s output (0.1216, the column the density
            computes), then compare the two multipliers.</>}
          parts={[
            {
              title: <>How often does it cover?</>,
              steps: [
                { do: <>The interval misses if the mean is more than 1.96 standard errors away. But the standard error is estimated from the same five scores, so this distance follows <M>{r`t_4`}</M>, not the normal curve.</> },
                { do: <>For <M>{r`t_4`}</M>, the chance of being farther out than 1.96 is 0.1216.</>, math: r`1 - 0.1216 = 0.8784` },
              ],
              so: <>87.84% of the time, and not 95%</>,
            },
            {
              title: <>How much wider is the t interval?</>,
              steps: [
                { do: <>Both intervals use the same standard error. Only the multipliers differ.</>, math: r`\frac{2.776}{1.960} = 1.42` },
              ],
              so: <>1.42 times</>,
            },
          ]}
          answer={<>The 1.96 interval covers 87.84% of the time; the t interval is 1.42 times as wide.</>}
          check={<>The coverage cell measured 0.8752 with five test-set scores, and the lab measures 0.8821 with five
            values of the noise feature, both close to 0.8784.</>}
          trap={<>Thinking the shortfall is small because 1.96 and 2.776 look close. An interval that claims 95% and
            delivers 88% misses 12 times in 100 instead of 5, more than twice as often as promised.</>}
        />

        <Worked
          n={3}
          verify="4.303, 0.8109"
          title="Three scores, by hand"
          technique="t₂ has a closed-form CDF: solve it for the quantile, evaluate it for the coverage"
          given={<>With three scores the t-statistic has 2 degrees of freedom, and <M>{String.raw`t_2`}</M> has the
            closed-form CDF <M>{String.raw`F(t) = \tfrac12 + t\big/\big(2\sqrt{2 + t^2}\big)`}</M>. Find the multiplier for a
            95% interval from three scores, and how often the 1.96 interval covers.</>}
          read={<>Two uses of one CDF: inverted for the quantile, evaluated for the coverage.</>}
          plan={<>The 97.5% point solves <M>{String.raw`F(t) = 0.975`}</M>, which means{" "}
            <M>{String.raw`t/\sqrt{2 + t^2} = 0.95`}</M>; square and solve. The coverage is{" "}
            <M>{String.raw`2F(1.96) - 1 = 1.96/\sqrt{2 + 1.96^2}`}</M>.</>}
          parts={[
            {
              title: <>The multiplier</>,
              steps: [
                { do: <>95% in the middle leaves 2.5% on each side. So look for the <M>{r`t`}</M> with <M>{r`F(t) = 0.975`}</M>.</>, math: r`\frac12 + \frac{t}{2\sqrt{2 + t^2}} = 0.975` },
                { do: <>Take away the <M>{r`\tfrac12`}</M>, and multiply by 2.</>, math: r`\frac{t}{\sqrt{2 + t^2}} = 0.95` },
                { do: <>Square both sides, and multiply by <M>{r`2 + t^2`}</M>.</>, math: r`t^2 = 0.9025\,(2 + t^2) = 1.805 + 0.9025\,t^2` },
                { do: <>Bring the <M>{r`t^2`}</M> together.</>, math: r`0.0975\,t^2 = 1.805 \;\Rightarrow\; t^2 = 18.51 \;\Rightarrow\; t = 4.303` },
              ],
              so: <>4.303</>,
            },
            {
              title: <>The coverage of the 1.96 interval</>,
              steps: [
                { do: <>The chance of being between −1.96 and 1.96 is <M>{r`2F(1.96) - 1`}</M>. With the formula above, the halves cancel.</>, math: r`\frac{1.96}{\sqrt{2 + 1.96^2}} = \frac{1.96}{\sqrt{5.8416}} = \frac{1.96}{2.417} = 0.8109` },
              ],
              so: <>81.09%</>,
            },
          ]}
          answer={<>A 95% interval from three scores needs 4.303; the 1.96 interval covers 81.09% of the time.</>}
          check={<>The table&rsquo;s <M>{String.raw`k = 2`}</M> row gives 4.303. With three test-set scores the coverage cell
            measured 0.8069 for the 1.96 interval and 0.9488 for the t interval.</>}
          trap={<>Thinking three scores are only a little worse than five. The multiplier jumps from 2.776 to 4.303, and
            the half-width, <M>{String.raw`4.303\,s/\sqrt3 = 2.48\,s`}</M>, is twice the <M>{String.raw`1.24\,s`}</M> of five
            scores.</>}
        />

        <Worked
          n={4}
          verify="0.0056, 0.0050, -0.0006, 0.0118"
          title="Is the gain bigger than seed noise?"
          technique="pair by seed and take differences: one sample, one t interval, and see whether it excludes 0"
          given={<>Two configurations are trained with the same five seeds. Seed by seed, the second scores higher by
            0.006, 0.011, −0.002, 0.009 and 0.004. Give a 95% interval for the true average gain.</>}
          read={<>Pairing by seed turns two sets of scores into one set of differences. The question is whether an
            interval for their mean leaves out 0.</>}
          plan={<>A t interval on the five differences, with <M>{String.raw`t_{4,\,0.975} = 2.776`}</M>.</>}
          steps={[
            { do: <>Both configurations use the same seeds. So work with the five gains, and forget the single scores. Their mean:</>, math: r`\bar d = \frac{0.006 + 0.011 - 0.002 + 0.009 + 0.004}{5} = \frac{0.028}{5} = 0.0056` },
            { do: <>The distances from it:</>, math: r`0.0004, \; 0.0054, \; -0.0076, \; 0.0034, \; -0.0016` },
            { do: <>Square, add, and divide by 4.</>, math: r`s^2 = \frac{0.0001012}{4} = 0.0000253, \qquad s = 0.0050` },
            { do: <>The standard error, times the multiplier for 4 degrees of freedom:</>, math: r`2.776 \cdot \frac{0.0050}{\sqrt5} = 0.0062` },
            { do: <>Take it away from the mean, and add it.</>, math: r`0.0056 - 0.0062 = -0.0006, \qquad 0.0056 + 0.0062 = 0.0118`, why: <>0 is inside. So the gain could still be nothing but seed noise.</> },
          ]}
          answer={<>The true average gain lies between −0.0006 and 0.0118. The interval includes 0, so five seeds cannot
            tell this gain from seed noise at 95%.</>}
          check={<>The t-statistic, <M>{String.raw`0.0056/(0.0050/\sqrt5) = 2.49`}</M>, falls short of 2.776: the same
            verdict, reached the way the hypothesis-test pages will reach it.</>}
          trap={<>Using 1.96. The interval becomes 0.0012 to 0.0100, which leaves out 0, and the gain looks real. Only the
            multiplier changed.</>}
        />

        <Practice
          problems={STUDENT_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>{String.raw`t_{k,\,u}`}</M> is the <M>u</M>-quantile, from the table above or
            a computer, and samples are normal and independent unless a problem says otherwise. The third band has
            progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Split an expectation with independence.</strong> <M>{String.raw`\mathbb E[Z^2 \cdot k/V]`}</M> is{" "}
            <M>{String.raw`\mathbb E[Z^2] \cdot k\,\mathbb E[1/V]`}</M>, and the heavy tails of t come from the small values
            of <M>V</M>. When those are too likely, with two degrees of freedom or fewer, the variance is infinite.
          </li>
          <li>
            <strong>Count arrangements instead of integrating.</strong> Two draws bracket their centre exactly when they
            fall on opposite sides of it, half the time, whatever the distribution.
          </li>
          <li>
            <strong>Moments of s are gamma integrals.</strong> <M>{String.raw`s^2`}</M> is unbiased and <M>s</M> is not;{" "}
            <M>{String.raw`\mathbb E\sqrt V`}</M> comes straight from the chi-squared density.
          </li>
          <li>
            <strong>Correlation changes the scale, not the shape.</strong> Equal correlations leave the chi-squared intact
            and stretch the mean&rsquo;s variance beyond what <M>s</M> can see, so the statistic is a scaled t.
          </li>
        </ul>

        <Proof title="where the t density comes from, why its variance is k/(k − 2), and why t turns into z">
          <p>
            <strong>The density.</strong> Given <M>{String.raw`V = v`}</M>, <M>{String.raw`T = Z\sqrt{k/v}`}</M> is normal
            with variance <M>{String.raw`k/v`}</M>, so its density is <M>{String.raw`\sqrt{v/k}\,\varphi\big(t\sqrt{v/k}\big)`}</M>.
            Average that over the <M>{String.raw`\chi^2_k`}</M> density:
          </p>
          <MathBlock>{String.raw`\begin{gathered} f_k(t) = \int_0^\infty \sqrt{\frac{v}{2\pi k}}\,e^{-t^2 v/(2k)} \cdot \frac{v^{k/2-1}e^{-v/2}}{2^{k/2}\,\Gamma(k/2)}\,dv \\ = \frac{1}{\sqrt{2\pi k}\;2^{k/2}\,\Gamma(k/2)} \int_0^\infty v^{\frac{k+1}{2}-1}\,e^{-\frac v2\left(1 + \frac{t^2}{k}\right)}\,dv. \end{gathered}`}</MathBlock>
          <p>
            The last integral is a gamma integral, <M>{String.raw`\Gamma\big(\tfrac{k+1}{2}\big)\big(2/(1 + t^2/k)\big)^{(k+1)/2}`}</M>.
            The powers of 2 leave <M>{String.raw`\sqrt2/\sqrt{2\pi} = 1/\sqrt\pi`}</M>, which gives the density in the
            statement box.
          </p>
          <p>
            <strong>A normal sample.</strong> With <M>{String.raw`Z = \sqrt n(\bar x - \mu)/\sigma`}</M> and{" "}
            <M>{String.raw`V = (n-1)s^2/\sigma^2`}</M>, the last page&rsquo;s proof showed <M>{String.raw`V \sim \chi^2_{n-1}`}</M>{" "}
            independent of <M>{String.raw`\bar x`}</M>, and <M>{String.raw`(\bar x - \mu)/(s/\sqrt n) = Z/\sqrt{V/(n-1)}`}</M>.
            That is <M>{String.raw`t_{n-1}`}</M> by definition. Both steps used normality, the independence most of all,
            and the losses showed what happens without it.
          </p>
          <p>
            <strong>The variance.</strong> <M>T</M> has mean 0 when it has one, and by independence{" "}
            <M>{String.raw`\mathbb E T^2 = \mathbb E[Z^2]\cdot k\,\mathbb E[1/V]`}</M>, with
          </p>
          <MathBlock>{String.raw`\mathbb E\!\left[\frac1V\right] = \int_0^\infty \frac{v^{k/2-2}e^{-v/2}}{2^{k/2}\,\Gamma(k/2)}\,dv = \frac{2^{k/2-1}\,\Gamma(k/2-1)}{2^{k/2}\,\Gamma(k/2)} = \frac{1}{k-2}.`}</MathBlock>
          <p>
            The integral converges only when <M>{String.raw`k/2 - 1 > 0`}</M>, so <M>{String.raw`\operatorname{Var} T = k/(k-2)`}</M>{" "}
            for <M>{String.raw`k > 2`}</M> and is infinite for <M>{String.raw`k \le 2`}</M>.
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong>Turning into z.</strong> <M>{String.raw`V/k`}</M> is an average of <M>k</M> squared standard normals,
            with mean 1 and variance <M>{String.raw`2/k`}</M>, so by the law of large numbers it tends to 1 and{" "}
            <M>{String.raw`T = Z/\sqrt{V/k}`}</M> tends to <M>Z</M>. On the density,{" "}
            <M>{String.raw`\tfrac{k+1}{2}\log(1 + t^2/k) \to t^2/2`}</M>, so the shape{" "}
            <M>{String.raw`(1 + t^2/k)^{-(k+1)/2}`}</M> tends to <M>{String.raw`e^{-t^2/2}`}</M>, and the constant, which
            makes the area 1, tends to <M>{String.raw`1/\sqrt{2\pi}`}</M>.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            That completes the three distributions every test uses. The next chapter turns them into intervals, starting
            with <Link href="/learn/statistical-inference/what-95-means" style={link}>what &ldquo;95%&rdquo; promises</Link>: a statement about the recipe across repeated samples, not about the one
            interval in front of you. In the world, where the truth is known, you can watch the recipe keep that promise,
            and break it.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The chi-squared distribution", href: "/learn/statistical-inference/the-chi-squared-distribution" },
            { label: "The standard normal and z-scores", href: "/learn/statistical-inference/the-standard-normal" },
            { label: "The law of large numbers & the CLT", href: "/learn/math-foundations/lln-and-clt" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Hypothesis tests and p-values", href: "/learn/linear-regression/hypothesis-tests-and-p-values" },
            { label: "The one-standard-error rule", href: "/learn/model-selection/one-standard-error-rule" },
            { label: "How many folds?", href: "/learn/model-selection/how-many-folds" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/the-chi-squared-distribution", label: "The chi-squared distribution" }}
          next={{ href: "/learn/statistical-inference/what-95-means", label: "What 95% means" }}
        />
      </div>
    </article>
  );
}

const codeBuild = `from math import lgamma, pi
from statistics import NormalDist

def t_pdf(x, k):                       # the density of t with k degrees of freedom
    return np.exp(lgamma((k + 1) / 2) - lgamma(k / 2) - 0.5 * np.log(k * pi) - (k + 1) / 2 * np.log1p(x * x / k))

def t_cdf(x, k, steps=4000):           # 1/2 plus the area from 0 to x, by Simpson's rule (the density is symmetric)
    g = np.linspace(0, x, steps + 1)
    w = np.ones(steps + 1)
    w[1:-1:2], w[2:-1:2] = 4, 2
    return 0.5 + (w * t_pdf(g, k)).sum() * (x / steps) / 3

def t_ppf(u, k, lo=0.0, hi=50.0):      # t_cdf only rises: halve the bracket
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if t_cdf(mid, k) < u else (lo, mid)
    return (lo + hi) / 2

rng = np.random.default_rng(11)
print("   k   share of 100,000 T beyond +-1.96   the density says   97.5% point   share beyond +-it")
for k in (1, 2, 4, 9, 29, 99):
    Z = rng.standard_normal(100_000)
    V = (rng.standard_normal((100_000, k)) ** 2).sum(axis=1)    # chi-squared with k degrees of freedom
    T = Z / np.sqrt(V / k)
    c = t_ppf(0.975, k)
    print(f"{k:>4}   {np.mean(np.abs(T) > 1.96):>32.4f}   {2 * (1 - t_cdf(1.96, k)):>16.4f}"
          f"   {c:>11.3f}   {np.mean(np.abs(T) > c):>17.4f}")
z = NormalDist().inv_cdf(0.975)
print(f"   the standard normal: beyond +-1.96 {2 * (1 - NormalDist().cdf(1.96)):.4f}, 97.5% point {z:.3f}")`;

const codeBuildLib = `from statistics import NormalDist
from scipy.stats import t

rng = np.random.default_rng(11)
print("   k   share of 100,000 T beyond +-1.96   the density says   97.5% point   share beyond +-it")
for k in (1, 2, 4, 9, 29, 99):
    Z = rng.standard_normal(100_000)
    V = (rng.standard_normal((100_000, k)) ** 2).sum(axis=1)
    T = Z / np.sqrt(V / k)
    c = t.ppf(0.975, k)
    print(f"{k:>4}   {np.mean(np.abs(T) > 1.96):>32.4f}   {2 * t.sf(1.96, k):>16.4f}"
          f"   {c:>11.3f}   {np.mean(np.abs(T) > c):>17.4f}")
z = NormalDist().inv_cdf(0.975)
print(f"   the standard normal: beyond +-1.96 {2 * (1 - NormalDist().cdf(1.96)):.4f}, 97.5% point {z:.3f}")`;

const outBuild = `   k   share of 100,000 T beyond +-1.96   the density says   97.5% point   share beyond +-it
   1                             0.3017             0.3003        12.706              0.0503
   2                             0.1895             0.1891         4.303              0.0499
   4                             0.1222             0.1216         2.776              0.0495
   9                             0.0805             0.0816         2.262              0.0494
  29                             0.0592             0.0597         2.045              0.0493
  99                             0.0531             0.0528         1.984              0.0504
   the standard normal: beyond +-1.96 0.0500, 97.5% point 1.960`;

const codeCover = `from scipy.stats import t

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
rng = np.random.default_rng(7)
print("values        n   z interval covers   t interval covers   t misses: too low   too high")
for name, x, m, sizes in (("scores", right, 100, (3, 5, 10, 30)), ("losses", loss, 1, (3, 5, 10, 30, 100, 1000))):
    mu = x.mean()                      # the truth: the world's accuracy, or its mean loss
    for n in sizes:
        # 20,000 samples of n values; each value averages m cases drawn independently from the world
        # (a score is the accuracy on a fresh test set of 100 cases; a loss is one case's loss)
        v = np.concatenate([x[rng.integers(0, N, (1000, n, m))].mean(axis=2) for _ in range(20)])
        xbar, se = v.mean(axis=1), v.std(axis=1, ddof=1) / np.sqrt(n)
        c = t.ppf(0.975, n - 1)
        print(f"{name:<7} {n:>6}   {np.mean(np.abs(xbar - mu) <= 1.96 * se):>17.4f}"
              f"   {np.mean(np.abs(xbar - mu) <= c * se):>17.4f}"
              f"   {np.mean(xbar + c * se < mu):>17.4f}   {np.mean(xbar - c * se > mu):>8.4f}")`;

const outCover = `values        n   z interval covers   t interval covers   t misses: too low   too high
scores       3              0.8069              0.9488              0.0213     0.0299
scores       5              0.8752              0.9480              0.0228     0.0291
scores      10              0.9227              0.9520              0.0202     0.0278
scores      30              0.9423              0.9535              0.0203     0.0262
losses       3              0.6208              0.7786              0.2188     0.0025
losses       5              0.7003              0.7730              0.2264     0.0006
losses      10              0.7684              0.8013              0.1981     0.0006
losses      30              0.8610              0.8703              0.1273     0.0024
losses     100              0.9198              0.9232              0.0707     0.0061
losses    1000              0.9456              0.9458              0.0381     0.0161`;
