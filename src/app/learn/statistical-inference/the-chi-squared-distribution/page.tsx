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
import ChiSquareLab from "@/components/labs/ChiSquareLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { CHISQ_PROBLEMS } from "@/content/inference/chisq";

const r = String.raw;
export const metadata = {
  title: "The chi-squared distribution — Manifold",
  description:
    "Square a standard normal and add k of them: the chi-squared distribution, with mean k and variance 2k. It is the distribution of a sample variance from normal data, and it gives an interval for a variance. On the world, a pure-noise feature's interval covers the truth 95% of the time; the long-tailed losses' covers it 43% of the time, and more data does not help. Four worked examples, then thirteen problems with complete solutions.",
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
// chi-squared quantiles, scipy.stats.chi2.ppf to three places
const CHI_TABLE: [number, string, string, string, string][] = [
  [1, "0.001", "0.004", "3.841", "5.024"],
  [2, "0.051", "0.103", "5.991", "7.378"],
  [3, "0.216", "0.352", "7.815", "9.348"],
  [4, "0.484", "0.711", "9.488", "11.143"],
  [5, "0.831", "1.145", "11.070", "12.833"],
  [9, "2.700", "3.325", "16.919", "19.023"],
  [10, "3.247", "3.940", "18.307", "20.483"],
  [15, "6.262", "7.261", "24.996", "27.488"],
  [24, "12.401", "13.848", "36.415", "39.364"],
  [29, "16.047", "17.708", "42.557", "45.722"],
  [50, "32.357", "34.764", "67.505", "71.420"],
];

export default function ChiSquaredPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>The chi-squared distribution</>}
        intro={<>Every z-score on the last page divided by a standard deviation <M>{String.raw`\sigma`}</M> that was
          known. It almost never is: it has to be estimated, by <M>s</M>, from the same sample. Before a statistic with{" "}
          <M>s</M> in it can be read off a table, you need to know how <M>{String.raw`s^2`}</M> itself varies. For normal
          data the answer is a distribution built from nothing but squared standard normals. For data that are not
          normal it can be badly wrong, and the world&rsquo;s losses show how badly.</>}
      />

      <div className="lesson">
        <h2>Square a standard normal, then add</h2>
        <p>
          Start with one standard normal <M>Z</M> and square it. <M>{String.raw`Z^2`}</M> is never negative, and it is
          at most <M>x</M> exactly when <M>Z</M> lies between <M>{String.raw`-\sqrt x`}</M> and <M>{String.raw`\sqrt x`}</M>,
          so <M>{String.raw`P(Z^2 \le x) = 2\Phi(\sqrt x) - 1`}</M>. The two-sided cutoff of the last page turns into a
          one-sided one: <M>|Z|</M> exceeds 1.96 five times in a hundred, so <M>{String.raw`Z^2`}</M> exceeds{" "}
          <M>{String.raw`1.96^2 = 3.84`}</M> five times in a hundred. Now add <M>k</M> independent squares. The total is
          the <strong>chi-squared distribution with k degrees of freedom</strong>, <M>{String.raw`\chi^2_k`}</M>. The cell
          builds it by brute force, 100,000 sums at each <M>k</M>, and compares the result with the
          distribution&rsquo;s 95% point, computed from its formula:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeBuild} withLibrary={codeBuildLib} />
        <CodeOutput label="output · both tabs print this">{outBuild}</CodeOutput>

        <p>
          Each squared standard normal has mean 1 and variance 2, so a sum of <M>k</M> of them has mean <M>k</M> and
          variance <M>{String.raw`2k`}</M>, and the simulated columns sit on <M>k</M> and <M>{String.raw`2k`}</M> to within
          sampling noise. The 95% point leaves 5% above it at every <M>k</M>. The last line shows the special case:{" "}
          <M>{String.raw`\chi^2_1`}</M> is just <M>{String.raw`Z^2`}</M>, and its 95% point is the normal&rsquo;s two-sided
          5% point, squared.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            If <M>{String.raw`Z_1, \dots, Z_k`}</M> are independent standard normals, then{" "}
            <M>{String.raw`Q = Z_1^2 + \dots + Z_k^2`}</M> has the <strong>chi-squared distribution with k degrees of
            freedom</strong>, <M>{String.raw`Q \sim \chi^2_k`}</M>, with density{" "}
            <M>{String.raw`x^{k/2-1}e^{-x/2}/\big(2^{k/2}\,\Gamma(k/2)\big)`}</M> for <M>{String.raw`x > 0`}</M>, and
          </p>
          <MathBlock>{String.raw`\mathbb E\,Q = k, \qquad \operatorname{Var} Q = 2k, \qquad \chi^2_a + \chi^2_b = \chi^2_{a+b}\ \text{(independent)}.`}</MathBlock>
          <p>
            For a sample of <M>n</M> independent values from a <strong>normal</strong> distribution with variance{" "}
            <M>{String.raw`\sigma^2`}</M>, the sample variance <M>{String.raw`s^2`}</M> (the <M>{String.raw`n-1`}</M> one)
            satisfies
          </p>
          <MathBlock>{String.raw`\frac{(n-1)s^2}{\sigma^2} \sim \chi^2_{n-1}, \quad \text{independent of } \bar x,`}</MathBlock>
          <p>
            so with <M>{String.raw`\chi^2_{n-1,\,u}`}</M> the <M>u</M>-quantile, a 95% interval for{" "}
            <M>{String.raw`\sigma^2`}</M> is{" "}
            <M>{String.raw`\big[(n-1)s^2/\chi^2_{n-1,\,0.975},\ (n-1)s^2/\chi^2_{n-1,\,0.025}\big]`}</M>, and for{" "}
            <M>{String.raw`\sigma`}</M> its square root. Both rest on the data being normal.
          </p>
        </div>

        <p>The quantiles the problems use, the 2.5%, 5%, 95% and 97.5% points of each <M>{String.raw`\chi^2_k`}</M>:</p>

        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left", paddingLeft: 0 }}><M>k</M></th>
                <th style={th}>2.5%</th>
                <th style={th}>5%</th>
                <th style={th}>95%</th>
                <th style={th}>97.5%</th>
              </tr>
            </thead>
            <tbody>
              {CHI_TABLE.map(([k, a, b, c, d]) => (
                <tr key={k}>
                  <td style={{ ...td, textAlign: "left", paddingLeft: 0, color: "var(--muted)" }}>{k}</td>
                  <td style={td}>{a}</td>
                  <td style={td}>{b}</td>
                  <td style={td}>{c}</td>
                  <td style={td}>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Why a sample variance is chi-squared</h2>
        <p>
          The sample variance adds up squared deviations, <M>{String.raw`(n-1)s^2 = \sum (x_i - \bar x)^2`}</M>, and for
          normal data each <M>{String.raw`(x_i - \mu)/\sigma`}</M> is a standard normal. If the deviations were measured
          from <M>{String.raw`\mu`}</M>, the sum divided by <M>{String.raw`\sigma^2`}</M> would be{" "}
          <M>{String.raw`\chi^2_n`}</M> straight from the definition. They are measured from <M>{String.raw`\bar x`}</M>{" "}
          instead, and the{" "}
          <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>page on estimators</Link> showed
          what that costs: <M>{String.raw`\sum(x_i - \bar x)^2`}</M> falls short of <M>{String.raw`\sum(x_i - \mu)^2`}</M>{" "}
          by <M>{String.raw`n(\bar x - \mu)^2`}</M>, which is one squared standard normal&rsquo;s worth. One degree of
          freedom is spent on estimating the mean, and <M>{String.raw`n - 1`}</M> are left. The proof at the bottom makes
          this exact. It also explains the mean <M>{String.raw`(n-1)\sigma^2`}</M> and variance{" "}
          <M>{String.raw`2(n-1)\sigma^4`}</M> that the estimators page borrowed.
        </p>
        <p>
          The proof needs the data to be normal, and the world offers a clean test of that. Two of its ten features are
          pure noise: <code>make_classification</code> fills them with standard normal draws. Its per-case losses are
          the opposite, with an excess kurtosis of 22.6. The cell draws 20,000 samples of each at five sizes and checks
          the distribution of <M>{String.raw`(n-1)s^2/\sigma^2`}</M> against <M>{String.raw`\chi^2_{n-1}`}</M>. The last
          column is how often the 95% interval for the variance would contain the true one:
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeVar} />
        <CodeOutput>{outVar}</CodeOutput>

        <p>
          The noise feature does what the theorem says at every size: mean <M>k</M>, variance <M>{String.raw`2k`}</M>,
          2.5% in each tail, 95% covered. The losses get the mean right. <M>{String.raw`s^2`}</M> is unbiased for any
          data, as the estimators page proved, so the average is still <M>k</M>. But their spread is ten or more times
          what the table assumes. Roughly a third of the samples land below the table&rsquo;s 2.5% point, because most
          samples hold few of the rare huge losses, and between a tenth and a quarter land above the 97.5% point:
          those are the samples that catch several. The interval covers the truth 56% of the time at 5 losses and 43% at 100. Unlike the mean on the last
          page, more data does not rescue it: at 1,000 losses it still covers 43%. The variance of{" "}
          <M>{String.raw`s^2`}</M> depends on the fourth power of the data, and the chi-squared table quietly assumes
          the normal&rsquo;s fourth power. Problem 13 works out where the 43% comes from.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>With samples of 5 values of the noise feature, the 95% interval for the variance covers the truth 95%
            of the time. Take samples of 100 of the world&rsquo;s losses instead, twenty times as much data. How often does
            the same interval cover the true variance?</>}
          options={["About 95%", "About 85%", "About 65%", "About 43%"]}
          nudge="Locked in. Switch the lab to the losses, choose k = 99 (samples of 100) and ask for the middle 95%."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>With squared normals, step <M>k</M> from 1 up to 99 and watch the shape. Then ask for the middle 95%
            and switch between the noise feature and the losses at each <M>k</M>.</>}
          insight={<>At <M>{String.raw`k = 1`}</M> the chi-squared is a spike at zero with a long tail; by 29 it is a
            fairly symmetric hump around <M>k</M>, and by 99 almost a normal curve. Squared normals and the noise
            feature&rsquo;s <M>{String.raw`(n-1)s^2/\sigma^2`}</M> sit on the curve at every <M>k</M>. The losses keep the
            right average and ten times the spread. At 100 losses, 35% of samples fall below the 2.5% point and 22% above
            the 97.5% point, so the interval covers 43%; a fifth of the samples lie off the left of the frame and an eighth
            off the right.</>}
        >
          <ChiSquareLab />
        </LabFrame>

        <h2>An interval for a variance</h2>
        <p>
          The statement box turns the distribution into an interval the way every interval in the coming chapters is
          made. <M>{String.raw`(n-1)s^2/\sigma^2`}</M> lies between the 2.5% and 97.5% points with probability 0.95;
          solve both inequalities for the unknown <M>{String.raw`\sigma^2`}</M>, and dividing by the larger point gives
          the lower end. Two features stand out. The interval is lopsided, stretching much further above{" "}
          <M>{String.raw`s^2`}</M> than below, because the chi-squared&rsquo;s long tail is on the right. And it is wide.
          With five seeds it runs from 0.6 to 2.9 times the observed standard deviation (worked example 2), so five runs
          tell you the average score well and its spread hardly at all.
        </p>
        <p>
          It is also the most fragile interval in this track. A 95% interval for a mean, which the next chapters build,
          leans on the central limit theorem and recovers its coverage as samples grow. This one leans on the data being
          normal and never recovers if they are not. Use it when there is good reason to believe the data are close to
          normal, such as scores across seeds or the noise feature. For long-tailed quantities like losses or latencies,
          the bootstrap on the page about intervals without a formula does the job without the assumption.
        </p>

        <Callout color={MINT} title="Chi-squared statistics that don't need normal data">
          <p style={{ marginBottom: 0 }}>
            Most chi-squared statistics in practice are not sample variances, and they reach the chi-squared through the
            central limit theorem rather than through normal data, which makes them far sturdier. A z-statistic squared
            is <M>{String.raw`\chi^2_1`}</M>, which is how the z-tests for{" "}
            <Link href="/learn/logistic-regression/statistical-significance-of-coefficients" style={link}>logistic
            regression coefficients</Link> are often reported. Pearson&rsquo;s statistic for counts,{" "}
            <M>{String.raw`\sum(\text{observed} - \text{expected})^2/\text{expected}`}</M>, is approximately chi-squared
            when the expected counts are large: it can test whether the last page&rsquo;s ten bins of 500 losses, 35 to 73
            where 50 were expected, are just luck (the page on{" "}
            <Link href="/learn/statistical-inference/chi-squared-tests" style={link}>chi-squared tests</Link> does it).
            McNemar&rsquo;s test for two
            models on one test set is a <M>{String.raw`\chi^2_1`}</M>. And when <M>k</M> parameters that do nothing are
            added to a model fitted by maximum likelihood, twice the gain in log-likelihood they buy by luck is
            approximately <M>{String.raw`\chi^2_k`}</M>. That gives &ldquo;does this group of features help?&rdquo; a
            yardstick.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Quantiles come from the table above. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="0.0500, 12, 96"
          title="Standardise before you square"
          technique="divide each normal by its σ first: Σ(eᵢ/σ)² is χ²ₖ, so Σeᵢ² is σ² times one"
          given={<>Three independent errors are each normal with mean 0 and variance 4. Let <M>S</M> be the sum of their
            squares. Find <M>{String.raw`P(S > 31.26)`}</M>, and the mean and variance of <M>S</M>.</>}
          read={<>A sum of squared normals, but not standard ones. The chi-squared table only speaks of standard normals.</>}
          plan={<>Divide each error by its standard deviation, 2. Then <M>{String.raw`S/4`}</M> is a sum of three squared
            standard normals, which is <M>{String.raw`\chi^2_3`}</M>, and every question about <M>S</M> becomes one about{" "}
            <M>{String.raw`S/4`}</M>.</>}
          parts={[
            {
              title: <>The probability</>,
              steps: [
                { do: <>The chi-squared table is about <em>standard</em> normals, with variance 1. These errors have the variance 4, so the standard deviation 2. Divide each by 2 before you square it.</>, math: r`\left(\frac{e_1}{2}\right)^2 + \left(\frac{e_2}{2}\right)^2 + \left(\frac{e_3}{2}\right)^2 = \frac S4` },
                { do: <>So <M>{r`\tfrac S4`}</M> is a sum of three squared standard normals: <M>{r`\chi^2_3`}</M>. Divide the 31.26 by 4 as well.</>, math: r`P(S > 31.26) = P\left(\chi^2_3 > \frac{31.26}{4}\right) = P(\chi^2_3 > 7.815)` },
                { do: <>7.815 is the 95% point in the table for 3 degrees of freedom.</> },
              ],
              so: <>0.05</>,
            },
            {
              title: <>Mean and variance</>,
              steps: [
                { do: <><M>{r`\chi^2_3`}</M> has the mean 3 and the variance <M>{r`2 \cdot 3 = 6`}</M>. And <M>{r`S`}</M> is 4 times as large.</>, math: r`4 \cdot 3 = 12` },
                { do: <>In the variance, a factor counts squared.</>, math: r`4^2 \cdot 6 = 96` },
              ],
              so: <>12 and 96</>,
            },
          ]}
          answer={<><M>{String.raw`P(S > 31.26) = 0.05`}</M>; <M>S</M> has mean 12 and variance 96.</>}
          check={<>Each <M>{String.raw`e_i^2`}</M> has mean equal to the variance, 4, and three of them average 12. For the
            variance, <M>{String.raw`\operatorname{Var}(e^2) = \mathbb E e^4 - (\mathbb E e^2)^2 = 3\sigma^4 - \sigma^4 = 2\sigma^4 = 32`}</M>,
            and three independent ones give 96.</>}
          trap={<>Looking up 31.26 in the <M>{String.raw`\chi^2_3`}</M> row directly. It is far beyond every point there
            and suggests a near-impossible event, when it is an ordinary 1-in-20 one. The table is for standard normals
            only, so divide by <M>{String.raw`\sigma^2`}</M> first.</>}
        />

        <Worked
          n={2}
          verify="0.0036, 0.0172"
          title="Five seeds can't pin down the spread"
          technique="invert the pivot (n − 1)s²/σ² ~ χ²ₙ₋₁; square roots carry the interval from σ² to σ"
          given={<>Five training runs with different seeds give test accuracies with sample standard deviation{" "}
            <M>{String.raw`s = 0.006`}</M>. Assuming the accuracies are normal, give a 95% interval for the true
            seed-to-seed standard deviation <M>{String.raw`\sigma`}</M>.</>}
          read={<>An interval for a spread, not for a mean, from very little data.</>}
          plan={<>With <M>{String.raw`n = 5`}</M>, <M>{String.raw`4s^2/\sigma^2 \sim \chi^2_4`}</M>. Its 2.5% and 97.5% points
            are 0.484 and 11.143. Solve for <M>{String.raw`\sigma^2`}</M>, then take square roots, which keep the order.</>}
          steps={[
            { do: <>With five normal values, <M>{r`\tfrac{4s^2}{\sigma^2}`}</M> follows <M>{r`\chi^2_4`}</M>. In 95% of cases it lies between the two points from the table.</>, math: r`0.484 \le \frac{4 \cdot 0.006^2}{\sigma^2} \le 11.143` },
            { do: <>Solve the right half for <M>{r`\sigma^2`}</M>. It gives the lower end.</>, math: r`\sigma^2 \ge \frac{4 \cdot 0.006^2}{11.143}` },
            { do: <>Take the root.</>, math: r`\sigma \ge 0.006\sqrt{\frac{4}{11.143}} = 0.0036` },
            { do: <>Solve the left half in the same way. It gives the upper end.</>, math: r`\sigma \le 0.006\sqrt{\frac{4}{0.484}} = 0.0172`, why: <>The upper end is almost five times the lower one. Five values say very little about a spread.</> },
          ]}
          answer={<>The true seed-to-seed standard deviation is between 0.0036 and 0.0172, with 95% confidence.</>}
          check={<>The interval runs from 0.6 to 2.9 times <M>s</M>, a factor of almost five from end to end. Problem 7
            repeats this with ten seeds and gets 0.69 to 1.83 times: twice the data narrows it, but a spread is always
            harder to pin down than an average.</>}
          trap={<>Quoting <M>{String.raw`s \pm`}</M> something. The interval is not symmetric around <M>s</M>, and a
            symmetric one would put its lower end too low and its upper end far too low. The upper end, 2.9 times what was
            seen, is the one that matters when deciding whether a 0.01 gain between two configurations could be seed
            luck.</>}
        />

        <Worked
          n={3}
          verify="40.56, 0.0186"
          title="Has the error spread changed?"
          technique="under 'no change', (n − 1)s²/σ₀² is χ²ₙ₋₁: compute it and read its tail"
          given={<>A regression model&rsquo;s errors have long had standard deviation 4. On 25 new cases the sample
            standard deviation is 5.2. If nothing has changed and the errors are normal, how surprising is that?</>}
          read={<>A test about a variance, set up exactly like the interval: assume a value, compute the pivot, see where
            it falls.</>}
          plan={<>Under the assumption <M>{String.raw`\sigma = 4`}</M>, the statistic{" "}
            <M>{String.raw`24s^2/16`}</M> is <M>{String.raw`\chi^2_{24}`}</M>. Compare it with the table, then get its
            exact upper tail.</>}
          steps={[
            { do: <>Suppose nothing has changed, so <M>{r`\sigma`}</M> is still 4. Then this number follows <M>{r`\chi^2`}</M> with <M>{r`25 - 1 = 24`}</M> degrees of freedom:</>, math: r`\frac{(n - 1)s^2}{\sigma^2} = \frac{24 \cdot 5.2^2}{4^2}` },
            { do: <>Work it out.</>, math: r`\frac{24 \cdot 27.04}{16} = 40.56` },
            { do: <>Compare it with the table. The 97.5% point is 39.364.</>, math: r`40.56 > 39.364` },
            { do: <>The exact chance of getting this much or more:</>, math: r`P(\chi^2_{24} \ge 40.56) = 0.0186`, why: <>That’s 1.86%. Rather surprising, if nothing had changed.</> },
          ]}
          answer={<>The statistic is 40.56; a spread at least this large would occur 1.86% of the time if nothing had
            changed.</>}
          check={<>The statistic&rsquo;s mean under &ldquo;no change&rdquo; is 24 and its standard deviation{" "}
            <M>{String.raw`\sqrt{48} = 6.9`}</M>, so 40.56 is 2.4 of those above it, in line with a tail of about 2%.</>}
          trap={<>Trusting the 1.86% for errors that are not normal. If the errors have long tails, this statistic is far
            more spread out than <M>{String.raw`\chi^2_{24}`}</M>, as the losses showed, and &ldquo;surprising&rdquo; spreads
            turn up much more often than the table says even when nothing has changed.</>}
        />

        <Worked
          n={4}
          verify="5.824, 12.856, 5.472, 12.528"
          title="A test MSE is a scaled chi-squared"
          technique="n·MSE/σ² is χ²ₙ when the errors have mean 0; for large n, χ²ₖ ≈ N(k, 2k)"
          given={<>A model&rsquo;s errors on new cases are independent normal with mean 0 and variance 9. Between which
            values does the test MSE on 50 cases fall 95% of the time? Compare with the normal approximation.</>}
          read={<>The test MSE is itself a random quantity, and this asks how much it moves from one test set to the
            next.</>}
          plan={<><M>{String.raw`50 \cdot \text{MSE}/9 = \sum (e_i/3)^2 \sim \chi^2_{50}`}</M>: no mean is estimated, so
            all 50 degrees of freedom remain. Scale the table&rsquo;s points by <M>{String.raw`9/50`}</M>. For the
            approximation, the MSE has mean 9 and standard deviation <M>{String.raw`9\sqrt{2/50} = 1.8`}</M>.</>}
          parts={[
            {
              title: <>Exactly</>,
              steps: [
                { do: <>Divide each error by its standard deviation, 3, and square. The sum of 50 of these follows <M>{r`\chi^2_{50}`}</M>.</>, math: r`\frac{50 \cdot \text{MSE}}{9} \sim \chi^2_{50}`, why: <>No mean is estimated here, so all 50 are free.</> },
                { do: <>The middle 95% of <M>{r`\chi^2_{50}`}</M> runs from 32.357 to 71.420. Multiply by 9 and divide by 50.</>, math: r`\frac{9 \cdot 32.357}{50} = 5.824, \qquad \frac{9 \cdot 71.420}{50} = 12.856` },
              ],
              so: <>From 5.824 to 12.856</>,
            },
            {
              title: <>With the normal curve</>,
              steps: [
                { do: <>The MSE has the mean 9. Its standard deviation is</>, math: r`9\sqrt{\frac{2}{50}} = 1.8` },
                { do: <>Go 1.96 of them to both sides.</>, math: r`9 - 1.96 \cdot 1.8 = 5.472, \qquad 9 + 1.96 \cdot 1.8 = 12.528` },
              ],
              so: <>From 5.472 to 12.528. Both ends are a bit too low, because the true curve leans to the right.</>,
            },
          ]}
          answer={<>The test MSE falls between 5.824 and 12.856 in 95% of test sets of 50; the normal approximation gives
            5.472 to 12.528.</>}
          check={<>The exact range is shifted right of the symmetric one, because <M>{String.raw`\chi^2_{50}`}</M> still
            leans right. And the range is wide: a model whose true MSE is 9 measures anything from 5.8 to 12.9 on 50
            cases, which is plenty of room for two equally good models to look different.</>}
          trap={<>Using <M>{String.raw`\chi^2_{49}`}</M> out of habit. Degrees of freedom are lost only to quantities
            estimated from the same numbers. Errors measured against a known mean of 0 keep all 50; the sample
            variance of the errors around their own mean would have 49.</>}
        />

        <Practice
          problems={CHISQ_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. <M>{String.raw`\chi^2_{k,\,u}`}</M> is the <M>u</M>-quantile, from the table
            above or a computer, and the sample-variance results assume normal data unless a problem says otherwise. The
            third band has progressive hints: take the first early and the second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Recognise <M>{String.raw`\chi^2_2`}</M> as an exponential.</strong> Its density is{" "}
            <M>{String.raw`e^{-x/2}/2`}</M>, so its tail is <M>{String.raw`e^{-x/2}`}</M> and its quantiles need no table;
            for even <M>k</M> the CDF is always a short closed form.
          </li>
          <li>
            <strong>Pool sums of squares, not variances.</strong> Chi-squareds from independent samples add, degrees of
            freedom and all, so the combined estimate weights each sample by its degrees of freedom.
          </li>
          <li>
            <strong>Standardise against the true spread.</strong> When the data are not normal the statistic keeps its
            mean but not its variance, and the table&rsquo;s cutoffs then sit at the wrong number of real standard
            deviations.
          </li>
        </ul>

        <Proof title="why χ²ₖ has mean k and variance 2k, why chi-squareds add, and why (n − 1)s²/σ² is χ²ₙ₋₁">
          <p>
            <strong>Mean and variance.</strong> <M>{String.raw`\mathbb E Z^2 = \operatorname{Var} Z = 1`}</M>. For the fourth
            moment, integrate by parts with <M>{String.raw`\varphi'(z) = -z\varphi(z)`}</M>:{" "}
            <M>{String.raw`\int z^4\varphi = \int z^3(-\varphi') = 3\int z^2\varphi = 3`}</M>. So{" "}
            <M>{String.raw`\operatorname{Var} Z^2 = 3 - 1 = 2`}</M>, and a sum of <M>k</M> independent copies has mean{" "}
            <M>k</M> and variance <M>{String.raw`2k`}</M>.
          </p>
          <p>
            <strong>Adding.</strong> For <M>{String.raw`t < \tfrac12`}</M>,
          </p>
          <MathBlock>{String.raw`\mathbb E\big[e^{tZ^2}\big] = \int \frac{e^{-(1-2t)z^2/2}}{\sqrt{2\pi}}\,dz = (1-2t)^{-1/2},`}</MathBlock>
          <p>
            since the integrand is a normal density with variance <M>{String.raw`1/(1-2t)`}</M>, short of its constant. A
            sum of <M>k</M> independent squares therefore has moment generating function{" "}
            <M>{String.raw`(1-2t)^{-k/2}`}</M>. Multiplying the functions of independent <M>{String.raw`\chi^2_a`}</M> and{" "}
            <M>{String.raw`\chi^2_b`}</M> gives <M>{String.raw`(1-2t)^{-(a+b)/2}`}</M>, which is{" "}
            <M>{String.raw`\chi^2_{a+b}`}</M>&rsquo;s, and as on the last page the function determines the distribution.
          </p>
          <p>
            <strong>The sample variance.</strong> Write the data as <M>{String.raw`x_i = \mu + \sigma Z_i`}</M>, with the{" "}
            <M>{String.raw`Z_i`}</M> independent standard normals, and stack them into a vector <M>Z</M>. Its density,{" "}
            <M>{String.raw`(2\pi)^{-n/2}e^{-|z|^2/2}`}</M>, depends only on the length <M>{String.raw`|z|`}</M>, so rotating{" "}
            <M>Z</M> by any orthogonal matrix <M>A</M> gives a vector <M>{String.raw`W = AZ`}</M> with the same density:
            its coordinates are again independent standard normals. Choose <M>A</M> with first row{" "}
            <M>{String.raw`(1/\sqrt n, \dots, 1/\sqrt n)`}</M>. Then <M>{String.raw`W_1 = \sqrt n\,\bar Z`}</M>, and since
            rotation keeps lengths,
          </p>
          <MathBlock>{String.raw`\sum_{i=2}^{n} W_i^2 = |Z|^2 - n\bar Z^2 = \sum_{i=1}^{n}(Z_i - \bar Z)^2 = \frac{(n-1)s^2}{\sigma^2}.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The left side is a sum of <M>{String.raw`n-1`}</M> independent squared standard normals, so{" "}
            <M>{String.raw`(n-1)s^2/\sigma^2 \sim \chi^2_{n-1}`}</M>, with mean <M>{String.raw`n-1`}</M> and variance{" "}
            <M>{String.raw`2(n-1)`}</M>. It involves only <M>{String.raw`W_2, \dots, W_n`}</M>, while{" "}
            <M>{String.raw`\bar x`}</M> involves only <M>{String.raw`W_1`}</M>, so the two are independent. Every step
            used the normal density&rsquo;s indifference to rotation. No other distribution has it, which is why the
            losses fall apart.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            A z-score divides by <M>{String.raw`\sigma`}</M>. Divide by <M>s</M> instead and the denominator is random:{" "}
            <M>{String.raw`s/\sigma = \sqrt{\chi^2_{n-1}/(n-1)}`}</M>, independent of the numerator. A standard normal
            over the square root of an independent chi-squared divided by its degrees of freedom is Student&rsquo;s t, the{" "}
            <Link href="/learn/statistical-inference/students-t" style={link}>next page</Link>, and the distribution behind every interval and test built from a handful of fold or seed scores.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The standard normal and z-scores", href: "/learn/statistical-inference/the-standard-normal" },
            { label: "Estimators, bias and the n − 1", href: "/learn/statistical-inference/estimators-and-bias" },
            { label: "Moment-generating functions", href: "/learn/math-foundations/mgf" },
            { label: "The Gaussian, up close", href: "/learn/math-foundations/gaussian" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Statistical significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
            { label: "Hypothesis tests & p-values", href: "/learn/linear-regression/hypothesis-tests-and-p-values" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/the-standard-normal", label: "The standard normal and z-scores" }}
          next={{ href: "/learn/statistical-inference/students-t", label: "Student's t" }}
        />
      </div>
    </article>
  );
}

const codeBuild = `from math import exp, log, lgamma
from statistics import NormalDist

def chi2_cdf(x, k):                    # P(chi-squared_k <= x): the incomplete gamma ratio P(k/2, x/2), by its series
    a, t = k / 2, x / 2
    term = total = 1 / a
    n = 0
    while term > 1e-16 * total:
        n += 1
        term *= t / (a + n)
        total += term
    return total * exp(a * log(t) - t - lgamma(a))

def chi2_ppf(u, k, lo=0.0, hi=200.0):  # chi2_cdf only rises: halve the bracket, as for Phi on the last page
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if chi2_cdf(mid, k) < u else (lo, mid)
    return (lo + hi) / 2

rng = np.random.default_rng(10)
print("   k   mean of 100,000 sums   their variance   95% point   share above it")
for k in (1, 2, 4, 9, 29):
    sums = (rng.standard_normal((100_000, k)) ** 2).sum(axis=1)   # each a sum of k squared standard normals
    c = chi2_ppf(0.95, k)
    print(f"{k:>4}   {sums.mean():>20.3f}   {sums.var():>14.2f}   {c:>9.3f}   {np.mean(sums > c):>14.4f}")
print()
z = NormalDist().inv_cdf(0.975)                                    # 1.95996...
print(f"Phi^-1(0.975) squared = {z ** 2:.4f};  the chi-squared(1) 95% point = {chi2_ppf(0.95, 1):.4f}")`;

const codeBuildLib = `from statistics import NormalDist
from scipy.stats import chi2

rng = np.random.default_rng(10)
print("   k   mean of 100,000 sums   their variance   95% point   share above it")
for k in (1, 2, 4, 9, 29):
    sums = (rng.standard_normal((100_000, k)) ** 2).sum(axis=1)
    c = chi2.ppf(0.95, k)
    print(f"{k:>4}   {sums.mean():>20.3f}   {sums.var():>14.2f}   {c:>9.3f}   {np.mean(sums > c):>14.4f}")
print()
z = NormalDist().inv_cdf(0.975)
print(f"Phi^-1(0.975) squared = {z ** 2:.4f};  the chi-squared(1) 95% point = {chi2.ppf(0.95, 1):.4f}")`;

const outBuild = `   k   mean of 100,000 sums   their variance   95% point   share above it
   1                  1.007             2.04       3.841           0.0512
   2                  2.008             4.02       5.991           0.0506
   4                  3.997             7.94       9.488           0.0493
   9                  8.998            18.09      16.919           0.0502
  29                 28.968            57.83      42.557           0.0490

Phi^-1(0.975) squared = 3.8415;  the chi-squared(1) 95% point = 3.8415`;

const codeVar = `from scipy.stats import chi2

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
noise = X_world[:, 7]                  # one of the world's two pure-noise features: standard normal draws
rng = np.random.default_rng(9)
print("source      n   mean of (n-1)s2/sigma2   its variance   below 2.5% pt   above 97.5% pt   covered")
for name, x in (("noise", noise), ("losses", loss)):
    sigma2 = x.var()                   # the true variance: the whole world's
    for n in (5, 10, 30, 100, 1000):
        k = n - 1
        # 20,000 samples of n cases, each case drawn independently, in chunks of 1,000
        s2 = np.concatenate([x[rng.integers(0, N, (1000, n))].var(axis=1, ddof=1) for _ in range(20)])
        q = k * s2 / sigma2
        lo, hi = chi2.ppf([0.025, 0.975], k)
        print(f"{name:<7} {n:>5}   {q.mean():>9.2f}  (k = {k:>3})   {q.var():>7.1f} (2k = {2 * k:>4})"
              f"   {np.mean(q < lo):>13.4f}   {np.mean(q > hi):>14.4f}   {np.mean((q >= lo) & (q <= hi)):>7.4f}")`;

const outVar = `source      n   mean of (n-1)s2/sigma2   its variance   below 2.5% pt   above 97.5% pt   covered
noise       5        4.01  (k =   4)       8.1 (2k =    8)          0.0259           0.0256    0.9485
noise      10        8.96  (k =   9)      17.6 (2k =   18)          0.0244           0.0239    0.9516
noise      30       29.10  (k =  29)      57.3 (2k =   58)          0.0219           0.0249    0.9532
noise     100       99.10  (k =  99)     195.2 (2k =  198)          0.0226           0.0265    0.9508
noise    1000      998.84  (k = 999)    1980.2 (2k = 1998)          0.0248           0.0244    0.9507
losses      5        3.97  (k =   4)      84.2 (2k =    8)          0.3473           0.0953    0.5575
losses     10        9.11  (k =   9)     198.4 (2k =   18)          0.4012           0.1356    0.4632
losses     30       28.93  (k =  29)     695.8 (2k =   58)          0.3796           0.1799    0.4405
losses    100       98.20  (k =  99)    2409.8 (2k =  198)          0.3518           0.2177    0.4305
losses   1000      996.58  (k = 999)   24017.3 (2k = 1998)          0.3105           0.2615    0.4280`;
