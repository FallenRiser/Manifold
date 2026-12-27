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
import SliceLab from "@/components/labs/SliceLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { CHI_PROBLEMS } from "@/content/inference/chitests";

const r = String.raw;
export const metadata = {
  title: "Chi-squared tests — Manifold",
  description:
    "Pearson's statistic for counts: goodness of fit, independence in a table, expected counts and degrees of freedom. Measured on a world with known truth: a randomly drawn test set that fails a goodness-of-fit test at p = 0.008, a real 4.8-point gap in error rate between the classes that 500 cases cannot see, a slicing that finds a pattern 98% of the time where halving it finds it 20%, and test sets gathered in groups, whose errors clump so much that the usual 95% interval for the accuracy covers 60% of the time. Four worked examples, then thirteen problems with complete solutions.",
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

export default function ChiSquaredTestsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Chi-squared tests</>}
        intro={<>The tests so far compared means. Many questions about a model are about counts instead: does a test set
          spread across categories the way the world does, do the errors fall evenly across the classes or the slices of
          a feature, do they arrive one independent case at a time? Pearson&rsquo;s chi-squared statistic answers all of
          them with one formula. This page builds it, counts its degrees of freedom, and runs it on the world, where it
          flags your randomly drawn test set as unusual, misses a real gap between the classes, and, sliced the wrong
          way, cannot see a pattern that is plain in the data.</>}
      />

      <div className="lesson">
        <h2>One statistic for counts</h2>
        <p>
          A count of cases in one category is binomial: each of the <M>n</M> cases lands there with some probability{" "}
          <M>p</M>, so the count has mean <M>np</M> and variance <M>{String.raw`np(1-p)`}</M>, which is close to{" "}
          <M>np</M> when <M>p</M> is small. So (observed &minus; expected)/&radic;expected is roughly a z-score, and
          squaring and adding these gives roughly a sum of squared standard normals: the construction of{" "}
          <Link href="/learn/statistical-inference/the-chi-squared-distribution" style={link}>the chi-squared
          distribution</Link>. It is not quite one squared normal per category. The counts must add up to <M>n</M>, which
          takes one away, and every quantity estimated from the same counts takes away another.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>Pearson&rsquo;s statistic</strong> for observed counts <M>{String.raw`O_j`}</M> against expected
            counts <M>{String.raw`E_j`}</M> is
          </p>
          <MathBlock>{String.raw`X^2 = \sum_j \frac{(O_j - E_j)^2}{E_j},`}</MathBlock>
          <p>
            and when the expected counts are large it is approximately <M>{String.raw`\chi^2`}</M> on (cells &minus; 1
            &minus; parameters estimated from the counts) degrees of freedom. The two common tests are
          </p>
          <MathBlock>{String.raw`\begin{gathered} \text{goodness of fit, } k \text{ categories with claimed } p_j{:} \\ E_j = n p_j, \quad k - 1 - m \text{ df}; \\ \text{independence in an } r \times c \text{ table:} \\ E_{ij} = \frac{R_i\, C_j}{n}, \quad (r-1)(c-1) \text{ df}, \end{gathered}`}</MathBlock>
          <p>
            where <M>m</M> counts the parameters estimated from the data and <M>{String.raw`R_i`}</M>,{" "}
            <M>{String.raw`C_j`}</M> are the row and column totals. The approximation is usually trusted when every
            expected count is at least 5; merge sparse categories, or use an exact test, when it is not.
          </p>
        </div>

        <h2>Goodness of fit: is your test set like the world?</h2>
        <p>
          <Link href="/learn/statistical-inference/the-cdf" style={link}>The CDF page</Link> pushed your 500 cases&rsquo;
          losses through the world&rsquo;s CDF and counted them in ten tenths: 56, 39, 35, 43, 48, 54, 59, 50, 73, 43.
          Each tenth holds exactly 10,000 of the world&rsquo;s cases, so the claim &ldquo;these 500 were drawn at random
          from the world&rdquo; fixes every expected count at 50, and nothing is estimated: <M>{String.raw`10 - 1 = 9`}</M>{" "}
          degrees of freedom. The heavy tail of the losses does not matter here. The test counts cases, and a count is
          binomial whatever the shape of the thing being counted. First, a prediction.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>Your test set really was drawn at random from the world. How often would a random test set of 500 cases
            spread over the ten tenths at least as unevenly as yours?</>}
          options={[
            "About half the time: unevenness like this is normal",
            "About one time in five",
            "About one time in a hundred",
            "Never: counts like these prove the draw was not random",
          ]}
          nudge="Locked in. The cell's 'as uneven as yours' line answers it."
        />

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeOne} withLibrary={codeOneLib} />
        <CodeOutput label="output · both tabs print this">{outOne}</CodeOutput>

        <p>
          <M>{String.raw`X^2 = 22.2`}</M> on 9 degrees of freedom, p = 0.0083. Of 20,000 random test sets, 0.80% were at
          least as uneven: about one in 120. Yours is one of them. Nearly half of <M>{String.raw`X^2`}</M> comes from a
          single tenth, the ninth, which holds the world&rsquo;s borderline cases: the model gave the true class between
          37% and 57%, and 57% of them are wrong. Your test set has 73 of those where 50 were expected, 45 of them wrong.
          That is where its accuracy went. It scored 0.824, 1.2 standard errors below the world&rsquo;s 0.843, because the
          luck of the draw handed it 23 extra borderline cases.
        </p>
        <p>
          What a rejection means is narrower than it sounds. A goodness-of-fit test cannot tell a test set drawn from the
          wrong population from an unlucky draw from the right one; it says only how rare the unevenness would be by luck.
          Here the luck is known. In practice, a rejection is a reason to look for a cause, a different source or time
          period, and if none turns up, to remember that one random test set in a hundred looks like this. And this test
          was run because the 73 caught the eye on an earlier page; a test chosen after looking is weaker evidence than its
          p-value says, which the last chapter makes precise.
        </p>
        <p>
          The bins are a choice, and they matter. The same cases give p = 0.0095 in halves, 0.075 in fifths and 0.012 in
          twentieths (problem 12 shows why merging moves the verdict both ways). Fix the bins before looking. The fresh
          test sets check the theory: <M>{String.raw`X^2`}</M> averages 9.00, its variance is 18.24 (the chi-squared on 9
          degrees of freedom has 9 and 18), and it rejects 5.08% at 0.05. With 10 degrees of freedom, one per bin,
          forgetting that the ten counts must add to 500, it would reject 3.26%.
        </p>

        <h2>Independence: two ways of sorting the same cases</h2>
        <p>
          Sort your 500 cases two ways at once, by class and by right or wrong, and you have a 2 &times; 2 table. If the
          errors ignore the class, the chance of an error is the same in both rows, and its best estimate is the overall
          rate, 88 out of 500. Each expected count is then its row total times its column total over <M>n</M>. The world
          says the errors do not ignore the class: the model is wrong on 18.1% of class 0 and 13.3% of class 1. The cell
          tests your table, then slices the world into fifths of each feature in turn.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeTwo} withLibrary={codeTwoLib} />
        <CodeOutput label="output · both tabs print this">{outTwo}</CodeOutput>

        <p>
          On your cases <M>{String.raw`X^2 = 0.989`}</M> on 1 degree of freedom, p = 0.32: the real gap of 4.8 points goes
          unseen. The 2 &times; 2 statistic is exactly the square of the two-proportion z from{" "}
          <Link href="/learn/statistical-inference/z-tests" style={link}>the z-tests page</Link>, so the two tests are one
          test; the proof shows why. scipy&rsquo;s <code>chi2_contingency</code> applies Yates&rsquo; continuity
          correction to every 2 &times; 2 table unless you pass <code>correction=False</code>, which gives 0.769 and p =
          0.38 here. The correction makes the test more cautious. With counts this large the two versions agree on the
          verdict but print different numbers, so say which one you report.
        </p>
        <p>
          The model&rsquo;s errors depend on eight of the ten features in the world, some strongly (feature 0: 6% wrong in
          its lowest fifth, 26% in the middle one), some weakly (feature 3: 13% rising to 20%). With all 100,000 cases each
          of those eight is beyond doubt, p between 10<sup>&minus;99</sup> and below 10<sup>&minus;300</sup>, and
          features 7 and 9, which the labels never used, give p = 0.34 and 0.38. Your 500 cases find six of the eight at
          0.05 and miss the two weak ones, features 2 and 3, while feature 7 comes within a whisker of a false alarm (p =
          0.053). Ten tests at 0.05 on ten features that did nothing would raise at least one false alarm 40% of the
          time; the chapter on many comparisons deals with that. The degrees of freedom are <M>{String.raw`(5-1)(2-1) = 4`}</M> because the expected
          counts used the five row totals and the overall error rate, all taken from the same table.
        </p>

        <h2>What estimating costs: are the errors coin flips?</h2>
        <p>
          Every interval and test since <Link href="/learn/statistical-inference/what-95-means" style={link}>What 95%
          means</Link> has treated a test set&rsquo;s right-or-wrong outcomes as independent coin flips with one shared
          chance of error. A chi-squared test can check a pattern that assumption predicts. Cut the 500 cases into 50
          blocks of 10, in the order they were drawn, and count the errors in each. Independent flips at rate{" "}
          <M>p</M> make each block&rsquo;s count binomial, so the claim fixes the shares of blocks with 0, 1, 2 and more
          errors, once <M>p</M> is known. It is not known; it is estimated from the same 500 cases, and that costs a
          degree of freedom. Blocks with 3 or more errors are pooled so that every expected count is above 5.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeThree} withLibrary={codeThreeLib} />
        <CodeOutput label="output · both tabs print this">{outThree}</CodeOutput>

        <p>
          Your test set passes: <M>{String.raw`X^2 = 2.415`}</M> on 2 degrees of freedom, p = 0.30. On fresh random test
          sets <M>{String.raw`X^2`}</M> averages 2.07, close to <M>{String.raw`4 - 1 - 1 = 2`}</M>, and the test rejects
          5.1% of the time. Counted with 3 degrees of freedom, as if the rate had been given, it would reject 2.2%: an
          estimated parameter bends the expected counts towards the data, and the statistic shrinks by about one degree of
          freedom&rsquo;s worth.
        </p>
        <p>
          Now draw test sets the way many real ones are gathered: 50 sources of 10 cases each, where a source&rsquo;s cases
          resemble one another, like ten requests from one customer or ten scans from one patient. Here a source is a
          random case and its nine nearest neighbours in the world. The errors clump, <M>{String.raw`X^2`}</M> averages
          41.7, and the test rejects 99.8% of these test sets. That matters beyond this test. The number of errors in such
          a test set varies 4.5 times as much as for independent cases, so the binomial interval for the accuracy is
          less than half as wide as it should be, and it holds the world&rsquo;s accuracy on only 60% of these test sets
          (the neighbourhoods also lean slightly towards easy cases). Five hundred cases from fifty sources carry far less
          information than five hundred independent ones, and the binomial formula cannot tell.
        </p>
        <p>
          The rule of five for expected counts is a caution rather than a law. In the lab, feature 7 cut into 20 slices of
          100 cases expects fewer than one error per slice, and the test still rejects 4.5% of the time. Where it does go
          wrong is a single rare category (problem 10) and 2 &times; 2 tables with small counts, where Fisher&rsquo;s
          exact test, which conditions on the margins and adds up the exact probabilities of the tables, replaces it.
        </p>

        <LabFrame
          accent={MINT}
          tryThis={<>Start with feature 0 in five slices: its error rate climbs from 6% to 26% and falls again, and almost
            every test set of 500 rejects independence. Switch to two slices without drawing again, so the same test sets
            are cut in half. Then try feature 3, whose error rate only climbs, feature 2, which dips first, and feature 7,
            which the labels never used, at 20 slices of 100 cases.</>}
          insight={<>Over 20,000 test sets of 500 cases, feature 0&rsquo;s rise and fall is found 97.7% of the time with
            five slices, 95.5% with ten and 20.1% with two: halves average the peak away. Feature 3&rsquo;s steady climb is
            found most often with five slices (19.5%) and least with twenty (12.8%), since every extra slice adds a degree
            of freedom and little signal; feature 2, which dips before it climbs, is found most often with twenty (32.2%).
            No number of slices is best for every pattern, so choose it before you look. Feature 7 is rejected 4.5% to
            5.7% of the time at every setting, even at 20 slices of 100 cases, where a slice expects less than one
            error.</>}
        >
          <SliceLab />
        </LabFrame>

        <Callout color={MINT} title="Pearson's test and Fisher's degrees of freedom">
          <p style={{ marginBottom: 0 }}>
            Karl Pearson published the statistic in 1900, to judge whether observed frequencies could have come from a
            proposed distribution. For tables he counted the degrees of freedom as the number of cells less one, even
            when the expected counts had been worked out from the table&rsquo;s own totals. Fisher showed in 1922 that
            every quantity estimated from the data costs one, so a 2 &times; 2 table has one degree of freedom, not three.
            Pearson did not accept it, and the argument went on for years. Yates proposed his correction for small counts
            in 1934, and in 1936 Fisher turned the test on Mendel&rsquo;s pea experiments and found the opposite problem: a
            fit too good to be true (problem 11).
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Same shape as before: what the problem is really asking, which move to make and why, the steps, and an
          independent way to believe the answer. Try each before opening it.
        </p>

        <Worked
          n={1}
          verify="22.2, 0.0083, 6.728, 2.594"
          title="Is your test set like the world?"
          technique="the claim fixes every expected count, and the fixed total takes one degree of freedom"
          given={<>Your 500 cases fall into the world&rsquo;s ten tenths of loss as 56, 39, 35, 43, 48, 54, 59, 50, 73 and
            43. Each tenth holds exactly a tenth of the world. Could the 500 be a random draw from it? The 95% point of{" "}
            <M>{String.raw`\chi^2_9`}</M> is 16.92.</>}
          read={<>A goodness-of-fit test in which the claim fixes every expected count: 50 per tenth, nothing estimated.</>}
          plan={<>Squared deviations over 50, summed, against <M>{String.raw`\chi^2_9`}</M>. Then the same cases in two
            halves, as a z-test.</>}
          parts={[
            {
              title: <>The test on ten tenths</>,
              steps: [
                { do: <>If the claim is true, you’d expect a tenth of 500 in every box: 50. Take the difference for each box, and square it.</>, math: r`\begin{array}{c|cccccccccc} \text{count} & 56 & 39 & 35 & 43 & 48 & 54 & 59 & 50 & 73 & 43 \\ \hline \text{minus } 50 & 6 & -11 & -15 & -7 & -2 & 4 & 9 & 0 & 23 & -7 \\ \text{squared} & 36 & 121 & 225 & 49 & 4 & 16 & 81 & 0 & 529 & 49 \end{array}` },
                { do: <>Add up the squares, and divide by 50.</>, math: r`X^2 = \frac{1110}{50} = 22.2` },
                { do: <>There are ten boxes, and their counts add up to 500. So 9 are free. The 95% point for 9 is 16.92.</>, math: r`22.2 > 16.92` },
              ],
              so: <>Rejected. The p-value is 0.0083.</>,
            },
            {
              title: <>In two halves</>,
              steps: [
                { do: <>Add up the first five counts, and the last five.</>, math: r`56 + 39 + 35 + 43 + 48 = 221, \qquad 54 + 59 + 50 + 73 + 43 = 279` },
                { do: <>You’d expect 250 in each. Both are 29 away.</>, math: r`X^2 = \frac{29^2}{250} + \frac{29^2}{250} = 6.728` },
                { do: <>With two boxes, that’s the square of a z-score.</>, math: r`z = \sqrt{6.728} = 2.594` },
              ],
              so: <><M>{r`X^2 = 6.728`}</M>, with a p-value of 0.0095. Rejected as well.</>,
            },
          ]}
          answer={<><M>{String.raw`X^2 = 22.2`}</M> on 9 df, p = 0.0083: rejected. In halves,{" "}
            <M>{String.raw`X^2 = 6.728 = z^2`}</M> with <M>{String.raw`z = 2.594`}</M>, p = 0.0095.</>}
          check={<>Of 20,000 random test sets in the cell, 0.80% were at least as uneven. The draw was random; it is one of
            those.</>}
          trap={<>Using 10 degrees of freedom, one per bin. The ten counts must add to 500, so the last is fixed by the
            other nine; counted with 10, the test rejects 3.3% of the time when it promises 5%.</>}
        />

        <Worked
          n={2}
          verify="42.77, 0.989, 0.994, 0.769"
          title="Do the errors depend on the class?"
          technique="expected count = row total × column total / n, and a 2 × 2 X² is the pooled z, squared"
          given={<>On your test set, class 0 has 196 cases right and 47 wrong; class 1 has 216 right and 41 wrong. In the
            world the error rates are 18.1% and 13.3%. Does your test set show a difference?</>}
          read={<>The same 500 cases sorted two ways. Independence means one error rate for both rows, estimated by the
            overall 88/500.</>}
          plan={<>Expected counts from the margins and <M>{String.raw`X^2`}</M>; then the two-proportion <M>z</M> for
            comparison, and Yates&rsquo; version.</>}
          parts={[
            {
              title: <>The expected counts</>,
              steps: [
                { do: <>Write down the table with its totals.</>, math: r`\begin{array}{l|cc|c} & \text{right} & \text{wrong} & \text{all} \\ \hline \text{class 0} & 196 & 47 & 243 \\ \text{class 1} & 216 & 41 & 257 \\ \hline \text{all} & 412 & 88 & 500 \end{array}` },
                { do: <>If the class doesn’t matter, both rows have the same error rate, 88 of 500. So in class 0 you’d expect</>, math: r`243 \cdot \frac{88}{500} = 42.77 \text{ wrong}` },
                { do: <>The other three follow from the totals.</>, math: r`\begin{array}{l|cc} & \text{right} & \text{wrong} \\ \hline \text{class 0} & 200.23 & 42.77 \\ \text{class 1} & 211.77 & 45.23 \end{array}` },
              ],
              so: <>Each differs from the real count by 4.23.</>,
            },
            {
              title: <><M>{r`X^2`}</M></>,
              steps: [
                { do: <>For each box: the difference squared, divided by what you’d expect. The difference is the same everywhere, so put it in front.</>, math: r`X^2 = 4.232^2\left(\frac{1}{200.23} + \frac{1}{42.77} + \frac{1}{211.77} + \frac{1}{45.23}\right)` },
                { do: <>Work out both parts.</>, math: r`X^2 = 17.91 \cdot 0.05521 = 0.989` },
              ],
              so: <>A 2 by 2 table has 1 degree of freedom, so p = 0.32. No difference is shown.</>,
            },
            {
              title: <>The same as a z-test</>,
              steps: [
                { do: <>Compare the two error rates.</>, math: r`\frac{47}{243} = 0.1934, \qquad \frac{41}{257} = 0.1595` },
                { do: <>The standard error uses the common rate, <M>{r`\tfrac{88}{500} = 0.176`}</M>.</>, math: r`\sqrt{0.176 \cdot 0.824\left(\frac{1}{243} + \frac{1}{257}\right)} = 0.03408` },
                { do: <>Divide the difference by it.</>, math: r`z = \frac{0.1934 - 0.1595}{0.03408} = 0.994, \qquad z^2 = 0.989` },
              ],
              so: <>It’s the same test. Squared, z is <M>{r`X^2`}</M>.</>,
            },
            {
              title: <>With Yates’ correction</>,
              steps: [
                { do: <>Make each difference smaller by one half before you square it.</>, math: r`(4.232 - 0.5)^2 \cdot 0.05521 = 0.769` },
              ],
              so: <>0.769, with p = 0.38</>,
            },
          ]}
          answer={<><M>{String.raw`X^2 = 0.989`}</M>, p = 0.32 (<M>{String.raw`z = 0.994`}</M>); with Yates&rsquo;
            correction 0.769, p = 0.38. The real gap is not shown.</>}
          check={<>The cell prints the same numbers. The world&rsquo;s gap is real; 500 cases are simply too few to see 4.8
            points in an error rate near 16%, and the next page measures how few.</>}
          trap={<>Quoting <code>chi2_contingency</code>&rsquo;s default as &ldquo;the chi-squared test&rdquo;. For a 2
            &times; 2 table scipy applies Yates&rsquo; correction unless told <code>correction=False</code>, and the two
            print different p-values. Say which one you used.</>}
        />

        <Worked
          n={3}
          verify="7.22, 15.41, 14.81, 12.56, 2.415, 0.299"
          title="Are the errors coin flips?"
          technique="every parameter estimated from the counts costs one more degree of freedom"
          given={<>Your 500 cases, cut into 50 blocks of 10 in the order they were drawn, give 9 blocks with no errors, 11
            with one, 18 with two, 8 with three, 3 with four and 1 with five. If every case is an independent flip with one
            error rate, the errors per block are binomial. Test it. The 95% point of <M>{String.raw`\chi^2_2`}</M> is
            5.991.</>}
          read={<>Goodness of fit to a binomial whose rate is not given: it has to be estimated from the same blocks.</>}
          plan={<>Estimate <M>p</M>, build the expected counts for 0, 1, 2 and 3 or more errors, then{" "}
            <M>{String.raw`X^2`}</M> on <M>{String.raw`4 - 1 - 1`}</M> degrees of freedom.</>}
          parts={[
            {
              title: <>The expected counts</>,
              steps: [
                { do: <>Nobody told you the error rate, so estimate it. Count all errors in the blocks.</>, math: r`11 \cdot 1 + 18 \cdot 2 + 8 \cdot 3 + 3 \cdot 4 + 1 \cdot 5 = 88` },
                { do: <>Divide by the 500 cases.</>, math: r`\hat p = \frac{88}{500} = 0.176` },
                { do: <>If the errors are independent, the number in a block of 10 is binomial. For a block without an error, for example:</>, math: r`0.824^{10} = 0.1444` },
                { do: <>There are 50 blocks. Multiply, and do the same for 1, for 2, and for 3 or more errors.</>, math: r`\begin{array}{l|cccc} \text{errors} & 0 & 1 & 2 & 3+ \\ \hline \text{expected} & 7.22 & 15.41 & 14.81 & 12.56 \\ \text{seen} & 9 & 11 & 18 & 12 \end{array}`, why: <>4 or more errors would be expected in only about 4 blocks. That’s too few for a box of its own, so they join the 3s.</> },
              ],
            },
            {
              title: <><M>{r`X^2`}</M></>,
              steps: [
                { do: <>For each box: the difference squared, divided by the expected count.</>, math: r`X^2 = \frac{1.785^2}{7.22} + \frac{4.411^2}{15.41} + \frac{3.188^2}{14.81} + \frac{0.562^2}{12.56} = 2.415` },
                { do: <>Count the degrees of freedom: 4 boxes, minus 1 for the total, minus 1 for the rate you’ve estimated.</>, math: r`4 - 1 - 1 = 2` },
                { do: <>Compare with the 95% point.</>, math: r`2.415 < 5.991` },
              ],
              so: <>p = 0.30. The blocks look like independent flips.</>,
            },
          ]}
          answer={<><M>{String.raw`X^2 = 2.415`}</M> on 2 df, p = 0.30. The blocks look like independent flips.</>}
          check={<>The cell&rsquo;s 4,000 random test sets average <M>{String.raw`X^2 = 2.07`}</M>, close to 2, and reject
            5.1% of the time at 0.05.</>}
          trap={<>Using 3 degrees of freedom because there are four categories. The rate came from these same counts, which
            pulls the expected counts towards them; with 3 the test rejects 2.2% of the time instead of 5%.</>}
        />

        <Worked
          n={4}
          verify="157.5, 0.561"
          title="One test set, sorted by two models"
          technique="independence and equal accuracy are different questions about the same table"
          given={<>On your 500 cases both models are right on 392, only the model on 20, only the challenger on 39, and
            neither on 49. Test whether the two models&rsquo; errors are independent. Does the answer say which model is
            better?</>}
          read={<>A 2 &times; 2 table of the same cases sorted by two right-or-wrong labels. Independence asks whether one
            model&rsquo;s verdict on a case tells you anything about the other&rsquo;s.</>}
          plan={<>The 2 &times; 2 shortcut <M>{String.raw`X^2 = n(ad - bc)^2/(R_1R_2C_1C_2)`}</M>; then swap the two
            off-diagonal counts and repeat.</>}
          parts={[
            {
              title: <>The test</>,
              steps: [
                { do: <>Write down the table. The rows say what the model did, and the columns what the challenger did.</>, math: r`\begin{array}{l|cc|c} & \text{right} & \text{wrong} & \text{all} \\ \hline \text{model right} & 392 & 20 & 412 \\ \text{model wrong} & 39 & 49 & 88 \\ \hline \text{all} & 431 & 69 & 500 \end{array}` },
                { do: <>For a 2 by 2 table there’s a short formula. Multiply along both diagonals, and subtract.</>, math: r`392 \cdot 49 - 20 \cdot 39 = 19\,208 - 780 = 18\,428` },
                { do: <>Square that, times <M>{r`n`}</M>, over the product of the four totals.</>, math: r`X^2 = \frac{500 \cdot 18\,428^2}{412 \cdot 88 \cdot 431 \cdot 69} = 157.5` },
              ],
              so: <>That’s huge for 1 degree of freedom. The errors are strongly related.</>,
            },
            {
              title: <>How strongly?</>,
              steps: [
                { do: <>Divide by <M>{r`n`}</M>, and take the root.</>, math: r`\varphi = \sqrt{\frac{157.5}{500}} = 0.561` },
              ],
              so: <>0.561. What one model finds hard, the other usually finds hard too.</>,
            },
            {
              title: <>Does it say which model is better?</>,
              steps: [
                { do: <>Swap the 20 and the 39. Now the other model would be better by the same margin.</> },
                { do: <>In the formula, the product <M>{r`20 \cdot 39`}</M> stays the same, and so do the four totals.</> },
              ],
              so: <><M>{r`X^2`}</M> is still 157.5. So it can’t tell you which one is better.</>,
            },
          ]}
          answer={<><M>{String.raw`X^2 = 157.5`}</M>, <M>{String.raw`\varphi = 0.561`}</M>: the errors are strongly
            related. The test says nothing about which model is more accurate.</>}
          check={<>The accuracies are 412 and 431 out of 500. They differ only through the 20 and the 39, the cases where
            exactly one model is right, and the independence statistic treats those two counts alike.</>}
          trap={<>Reading a significant independence test on this table as &ldquo;the models differ&rdquo;. Two equally
            accurate models with related errors give a huge <M>{String.raw`X^2`}</M>; two models with independent errors
            and very different accuracies give none. Comparing accuracies on one test set uses only the 20 and the 39: that
            is McNemar&rsquo;s test, in chapter 5.</>}
        />

        <Practice
          problems={CHI_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Quantiles of chi-squared are given where a problem needs one, and p-values
            quoted in the solutions come from software. The third band has progressive hints: take the first early and the
            second late.</>}
        />

        <h2>What the third band is testing</h2>
        <p>Each of the last four problems turns on a structural move rather than a formula:</p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>Rare categories drive the variance.</strong> The exact variance of <M>{String.raw`X^2`}</M> carries a
            term in <M>{String.raw`\sum 1/p_j`}</M>, so one category expecting less than a case is enough to give the
            statistic a heavier tail than its chi-squared.
          </li>
          <li>
            <strong>A fit can be too good.</strong> Independent chi-squareds add, degrees of freedom and all, and a total
            far below its degrees of freedom is as suspicious as one far above.
          </li>
          <li>
            <strong>Merging cannot raise <M>{String.raw`X^2`}</M>.</strong> Cauchy&ndash;Schwarz in Engel form says a
            merged pair contributes no more than it did apart, but merging also gives up degrees of freedom, so the
            p-value can move either way.
          </li>
          <li>
            <strong>A grouping sees only what survives it.</strong> The expected <M>{String.raw`X^2`}</M> grows with the
            spread of the slices&rsquo; rates, and slices that average a rise with a fall cancel it.
          </li>
        </ul>

        <Proof title="why X² averages k − 1, why it is chi-squared on k − 1 degrees of freedom, why estimated margins cost (r − 1) + (c − 1) more, and the 2 × 2 shortcut">
          <p>
            <strong>The mean.</strong> Under the claim each <M>{String.raw`O_j`}</M> is binomial, so{" "}
            <M>{String.raw`E(O_j - np_j)^2 = np_j(1 - p_j)`}</M> and
          </p>
          <MathBlock>{String.raw`E[X^2] = \sum_j \frac{np_j(1 - p_j)}{np_j} = \sum_j (1 - p_j) = k - 1,`}</MathBlock>
          <p>
            exactly, for every <M>n</M>. Dividing by <M>{String.raw`E_j`}</M> rather than the variance{" "}
            <M>{String.raw`np_j(1-p_j)`}</M> is what makes each term average <M>{String.raw`1 - p_j`}</M> instead of 1.
          </p>
          <p>
            <strong>The distribution.</strong> The counts are multinomial, with covariance{" "}
            <M>{String.raw`n(\operatorname{diag} p - pp^{\mathsf T})`}</M>. Write{" "}
            <M>{String.raw`Z_j = (O_j - np_j)/\sqrt{np_j}`}</M> and <M>{String.raw`u = (\sqrt{p_1}, \dots, \sqrt{p_k})`}</M>,
            a unit vector because the <M>{String.raw`p_j`}</M> add to 1. Then
          </p>
          <MathBlock>{String.raw`\operatorname{Cov}(Z) = I - uu^{\mathsf T}, \qquad X^2 = \lVert Z \rVert^2.`}</MathBlock>
          <p>
            <M>{String.raw`I - uu^{\mathsf T}`}</M> projects onto the <M>{String.raw`k - 1`}</M> dimensions orthogonal to{" "}
            <M>u</M>; the constraint <M>{String.raw`\sum O_j = n`}</M> is <M>{String.raw`u \cdot Z = 0`}</M>. By the central
            limit theorem <M>Z</M> is close to normal with this covariance. Rotate the axes so that <M>u</M> is the last
            one: the other <M>{String.raw`k - 1`}</M> coordinates are independent standard normals and the last is 0, so{" "}
            <M>{String.raw`\lVert Z \rVert^2`}</M> is approximately <M>{String.raw`\chi^2_{k-1}`}</M>. With{" "}
            <M>{String.raw`k = 2`}</M>,
          </p>
          <MathBlock>{String.raw`X^2 = (O_1 - np)^2\left(\frac{1}{np} + \frac{1}{nq}\right) = \frac{(O_1 - np)^2}{npq} = z^2.`}</MathBlock>
          <p>
            <strong>Estimated parameters.</strong> If the <M>{String.raw`p_j`}</M> depend on <M>m</M> parameters estimated
            from the counts by maximum likelihood, the estimates move the expected counts towards the observed ones along{" "}
            <M>m</M> more directions, and to first order <M>Z</M> is projected onto a space of{" "}
            <M>{String.raw`k - 1 - m`}</M> dimensions. Independence in an <M>{String.raw`r \times c`}</M> table says{" "}
            <M>{String.raw`p_{ij} = a_i b_j`}</M>, which has <M>{String.raw`(r - 1) + (c - 1)`}</M> free parameters,
            estimated by the margins <M>{String.raw`R_i/n`}</M> and <M>{String.raw`C_j/n`}</M>. So
          </p>
          <MathBlock>{String.raw`\text{df} = (rc - 1) - (r - 1) - (c - 1) = (r - 1)(c - 1).`}</MathBlock>
          <p>
            <strong>The 2 &times; 2 shortcut.</strong> With cells <M>{String.raw`a, b, c, d`}</M> and{" "}
            <M>{String.raw`E_{11} = R_1C_1/n`}</M>,
          </p>
          <MathBlock>{String.raw`\begin{gathered} a - \frac{(a+b)(a+c)}{n} = \frac{a(a+b+c+d) - (a+b)(a+c)}{n} = \frac{ad - bc}{n}, \\ \sum \frac{1}{E_{ij}} = n\,\frac{R_2C_2 + R_2C_1 + R_1C_2 + R_1C_1}{R_1R_2C_1C_2} = \frac{n^3}{R_1R_2C_1C_2}. \end{gathered}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Every cell deviates by <M>{String.raw`\pm(ad - bc)/n`}</M>, so{" "}
            <M>{String.raw`X^2 = n(ad - bc)^2/(R_1R_2C_1C_2)`}</M>. Swapping <M>b</M> and <M>c</M> leaves{" "}
            <M>{String.raw`ad - bc`}</M> alone and only exchanges the row totals with the column totals, so{" "}
            <M>{String.raw`X^2`}</M> cannot tell which of the two off-diagonal cells is the larger.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            Your test set missed the classes&rsquo; real gap of 4.8 points, and the slice audit missed two real patterns. A
            test that does not reject has not shown that nothing is there; it may simply have had too few cases.{" "}
            <Link href="/learn/statistical-inference/power-and-sample-size" style={link}>The next page</Link> turns that
            around and asks how many cases it takes to find a gap of a given size: power and sample size.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "The chi-squared distribution", href: "/learn/statistical-inference/the-chi-squared-distribution" },
            { label: "z-tests", href: "/learn/statistical-inference/z-tests" },
            { label: "The CDF and its inverse", href: "/learn/statistical-inference/the-cdf" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Statistical significance of coefficients", href: "/learn/logistic-regression/statistical-significance-of-coefficients" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/statistical-inference/t-tests", label: "t-tests" }}
          next={{ href: "/learn/statistical-inference/power-and-sample-size", label: "Power and sample size" }}
        />
      </div>
    </article>
  );
}

const codeOne = `from scipy.stats import chi2

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
rank = np.argsort(np.argsort(loss))           # 0 for the world's smallest loss, N - 1 for its largest

def gof(cases, bins):                         # Pearson's X2 for cases spread over equal bins of the world
    b = rank[cases] * bins // N               # each bin holds N / bins of the world's cases
    O = (b[..., None] == np.arange(bins)).sum(axis=-2)
    E = cases.shape[-1] / bins
    return O, E, ((O - E) ** 2).sum(axis=-1) / E

O, E, X2 = gof(test, 10)
print("your 500 cases in the world's ten tenths of loss:", O)
print("each tenth's part of X2:", np.round((O - E) ** 2 / E, 2))
print(f"X2 = {X2:.2f} on 9 df, p = {chi2.sf(X2, 9):.4f}")
print("the same cases in 2, 5 and 20 equal bins: p =", ", ".join(f"{chi2.sf(gof(test, b)[2], b - 1):.4f}" for b in (2, 5, 20)))

rng = np.random.default_rng(16)
X = np.concatenate([gof(rng.integers(0, N, (1000, 500)), 10)[2] for _ in range(20)])
print("20,000 fresh test sets of 500 cases from the world, in the same ten tenths:")
print(f"  X2 averages {X.mean():.2f} with variance {X.var():.2f}; a chi-squared on 9 df has 9 and 18")
print(f"  as uneven as yours or more: {np.mean(X.round(6) >= round(X2, 6)):.4f}")
print(f"  rejected at 0.05 using 9 df: {np.mean(chi2.sf(X, 9) <= 0.05):.4f}; using 10 df: {np.mean(chi2.sf(X, 10) <= 0.05):.4f}")`;

const codeOneLib = `from scipy.stats import chisquare

loss = -np.log(model.predict_proba(X_world)[np.arange(N), y_world])
rank = np.argsort(np.argsort(loss))

def counts(cases, bins):                      # how many cases land in each of the world's equal bins
    b = rank[cases] * bins // N
    return (b[..., None] == np.arange(bins)).sum(axis=-2)

O = counts(test, 10)
r = chisquare(O)                              # expected counts default to equal ones: 50 each
print("your 500 cases in the world's ten tenths of loss:", O)
print("each tenth's part of X2:", np.round((O - 50) ** 2 / 50, 2))
print(f"X2 = {r.statistic:.2f} on 9 df, p = {r.pvalue:.4f}")
print("the same cases in 2, 5 and 20 equal bins: p =", ", ".join(f"{chisquare(counts(test, b)).pvalue:.4f}" for b in (2, 5, 20)))

rng = np.random.default_rng(16)
O = np.concatenate([counts(rng.integers(0, N, (1000, 500)), 10) for _ in range(20)])
res = chisquare(O, axis=1)
wrong_df = chisquare(O, axis=1, ddof=-1)      # ddof=-1 adds a degree of freedom: 10, the classic slip
print("20,000 fresh test sets of 500 cases from the world, in the same ten tenths:")
print(f"  X2 averages {res.statistic.mean():.2f} with variance {res.statistic.var():.2f}; a chi-squared on 9 df has 9 and 18")
print(f"  as uneven as yours or more: {np.mean(res.statistic.round(6) >= round(r.statistic, 6)):.4f}")
print(f"  rejected at 0.05 using 9 df: {np.mean(res.pvalue <= 0.05):.4f}; using 10 df: {np.mean(wrong_df.pvalue <= 0.05):.4f}")`;

const outOne = `your 500 cases in the world's ten tenths of loss: [56 39 35 43 48 54 59 50 73 43]
each tenth's part of X2: [ 0.72  2.42  4.5   0.98  0.08  0.32  1.62  0.   10.58  0.98]
X2 = 22.20 on 9 df, p = 0.0083
the same cases in 2, 5 and 20 equal bins: p = 0.0095, 0.0749, 0.0118
20,000 fresh test sets of 500 cases from the world, in the same ten tenths:
  X2 averages 9.00 with variance 18.24; a chi-squared on 9 df has 9 and 18
  as uneven as yours or more: 0.0080
  rejected at 0.05 using 9 df: 0.0508; using 10 df: 0.0326`;

const codeTwo = `from scipy.stats import chi2

def independence(T):                          # Pearson's test of independence on a table of counts
    E = T.sum(axis=1, keepdims=True) * T.sum(axis=0, keepdims=True) / T.sum()
    X2 = ((T - E) ** 2 / E).sum()
    df = (T.shape[0] - 1) * (T.shape[1] - 1)
    return X2, df, chi2.sf(X2, df), E

def table(group, k, cases):                   # one row per group, columns right and wrong
    g, w = group[cases], ~right[cases]
    return np.array([[np.sum((g == j) & ~w), np.sum((g == j) & w)] for j in range(k)])

wrong = ~right
print(f"the world: error rate {wrong[y_world == 0].mean():.4f} on class 0, {wrong[y_world == 1].mean():.4f} on class 1")
T = table(y_world, 2, test)
X2, df, p, E = independence(T)
print(f"your test set, [right, wrong] in class 0 and class 1: {T.tolist()}")
print(f"  expected if the errors ignore the class: {np.round(E, 2).tolist()}")
print(f"  X2 = {X2:.3f} on {df} df, p = {p:.4f}")
e0, e1, e = T[0, 1] / T[0].sum(), T[1, 1] / T[1].sum(), T[:, 1].sum() / T.sum()
z = (e0 - e1) / np.sqrt(e * (1 - e) * (1 / T[0].sum() + 1 / T[1].sum()))
print(f"  the two-proportion z-test of the same table: z = {z:.3f}, and z squared = {z * z:.3f}")
XY = ((np.abs(T - E) - 0.5) ** 2 / E).sum()
print(f"  with Yates' correction, scipy's default for a 2 x 2 table: X2 = {XY:.3f}, p = {chi2.sf(XY, 1):.4f}")

def show(p):
    return f"{p:.4f}" if p >= 0.0001 else ("< 1e-300" if p < 1e-300 else f"{p:.0e}")

print("errors across the fifths of each feature, 5 x 2 tables on 4 df")
print("  feature   the world's error rate in each fifth     the world: X2, p     your 500: X2, p")
everyone = np.arange(N)
for f in range(10):
    fifth = np.searchsorted(np.quantile(X_world[:, f], [0.2, 0.4, 0.6, 0.8]), X_world[:, f])
    Tw, Tt = table(fifth, 5, everyone), table(fifth, 5, test)
    xw, _, pw, _ = independence(Tw)
    xt, _, pt, _ = independence(Tt)
    rates = "  ".join(f"{v:.3f}" for v in Tw[:, 1] / Tw.sum(axis=1))
    print(f"  {f:>7}   {rates}   {xw:>8.1f} {show(pw):>9}   {xt:>7.2f} {show(pt):>7}")`;

const codeTwoLib = `from scipy.stats import chi2_contingency

wrong = ~right
def table(group, k, cases):                   # one row per group, columns right and wrong
    g, w = group[cases], ~right[cases]
    return np.array([[np.sum((g == j) & ~w), np.sum((g == j) & w)] for j in range(k)])

print(f"the world: error rate {wrong[y_world == 0].mean():.4f} on class 0, {wrong[y_world == 1].mean():.4f} on class 1")
T = table(y_world, 2, test)
r = chi2_contingency(T, correction=False)     # Pearson's X2 as defined above
print(f"your test set, [right, wrong] in class 0 and class 1: {T.tolist()}")
print(f"  expected if the errors ignore the class: {np.round(r.expected_freq, 2).tolist()}")
print(f"  X2 = {r.statistic:.3f} on {r.dof} df, p = {r.pvalue:.4f}")
e0, e1, e = T[0, 1] / T[0].sum(), T[1, 1] / T[1].sum(), T[:, 1].sum() / T.sum()
z = (e0 - e1) / np.sqrt(e * (1 - e) * (1 / T[0].sum() + 1 / T[1].sum()))
print(f"  the two-proportion z-test of the same table: z = {z:.3f}, and z squared = {z * z:.3f}")
ry = chi2_contingency(T)                      # the default, correction=True, applies Yates' to a 2 x 2
print(f"  with Yates' correction, scipy's default for a 2 x 2 table: X2 = {ry.statistic:.3f}, p = {ry.pvalue:.4f}")

def show(p):
    return f"{p:.4f}" if p >= 0.0001 else ("< 1e-300" if p < 1e-300 else f"{p:.0e}")

print("errors across the fifths of each feature, 5 x 2 tables on 4 df")
print("  feature   the world's error rate in each fifth     the world: X2, p     your 500: X2, p")
everyone = np.arange(N)
for f in range(10):
    fifth = np.searchsorted(np.quantile(X_world[:, f], [0.2, 0.4, 0.6, 0.8]), X_world[:, f])
    Tw, Tt = table(fifth, 5, everyone), table(fifth, 5, test)
    rw, rt = chi2_contingency(Tw), chi2_contingency(Tt)    # bigger than 2 x 2: no correction is applied
    rates = "  ".join(f"{v:.3f}" for v in Tw[:, 1] / Tw.sum(axis=1))
    print(f"  {f:>7}   {rates}   {rw.statistic:>8.1f} {show(rw.pvalue):>9}   {rt.statistic:>7.2f} {show(rt.pvalue):>7}")`;

const outTwo = `the world: error rate 0.1813 on class 0, 0.1329 on class 1
your test set, [right, wrong] in class 0 and class 1: [[196, 47], [216, 41]]
  expected if the errors ignore the class: [[200.23, 42.77], [211.77, 45.23]]
  X2 = 0.989 on 1 df, p = 0.3201
  the two-proportion z-test of the same table: z = 0.994, and z squared = 0.989
  with Yates' correction, scipy's default for a 2 x 2 table: X2 = 0.769, p = 0.3806
errors across the fifths of each feature, 5 x 2 tables on 4 df
  feature   the world's error rate in each fifth     the world: X2, p     your 500: X2, p
        0   0.061  0.159  0.263  0.209  0.094     4107.5  < 1e-300     29.74   6e-06
        1   0.191  0.228  0.183  0.122  0.062     2589.1  < 1e-300     10.10  0.0388
        2   0.159  0.118  0.144  0.161  0.203      581.4    2e-124      4.21  0.3789
        3   0.130  0.143  0.148  0.163  0.202      464.1     4e-99      8.40  0.0780
        4   0.182  0.180  0.180  0.154  0.089      960.7    1e-206     15.34  0.0040
        5   0.122  0.178  0.305  0.103  0.078     4927.1  < 1e-300     22.28  0.0002
        6   0.236  0.195  0.150  0.120  0.085     2154.2  < 1e-300     11.09  0.0255
        7   0.155  0.159  0.159  0.153  0.159        4.5    0.3437      9.36  0.0527
        8   0.093  0.221  0.185  0.135  0.151     1441.3  < 1e-300     11.00  0.0265
        9   0.157  0.157  0.154  0.156  0.161        4.2    0.3770      3.82  0.4303`;

const codeThree = `from scipy.stats import binom, chi2
from sklearn.neighbors import NearestNeighbors

wrong = ~right
def blocks(e):                                # errors in each block of 10 against a binomial, p estimated
    p = e.sum(axis=-1, keepdims=True) / (10 * e.shape[-1])
    O = np.stack([(e == 0).sum(-1), (e == 1).sum(-1), (e == 2).sum(-1), (e >= 3).sum(-1)], axis=-1)
    E = e.shape[-1] * np.concatenate([binom.pmf([0, 1, 2], 10, p), binom.sf(2, 10, p)], axis=-1)
    return O, E, p, ((O - E) ** 2 / E).sum(axis=-1)

e = wrong[test].reshape(50, 10).sum(axis=1)   # your 500 cases, in 50 blocks of 10
O, E, p, X2 = blocks(e)
print(f"your test set: {e.sum()} errors, so p = {p[0]:.3f}; blocks of 10 with 0, 1, 2 and 3+ errors")
print(f"  observed {O}, expected {np.round(E, 2)}")
print(f"  X2 = {X2:.3f}; 4 categories - 1 - 1 estimated = 2 df, p = {chi2.sf(X2, 2):.4f}")

rng = np.random.default_rng(17)
X = blocks(wrong[rng.integers(0, N, (4000, 50, 10))].sum(axis=2))[3]
print("4,000 fresh test sets of 500 cases drawn one at a time:")
print(f"  X2 averages {X.mean():.2f}; rejected at 0.05 using 2 df {np.mean(chi2.sf(X, 2) <= 0.05):.4f}, using 3 df {np.mean(chi2.sf(X, 3) <= 0.05):.4f}")

near = NearestNeighbors(n_neighbors=10).fit(X_world)
_, groups = near.kneighbors(X_world[rng.integers(0, N, 400 * 50)])   # a case and its 9 nearest neighbours
e = wrong[groups].sum(axis=1).reshape(400, 50)
X = blocks(e)[3]
acc = 1 - e.sum(axis=1) / 500
inside = np.abs(acc - right.mean()) <= 1.96 * np.sqrt(acc * (1 - acc) / 500)
print("400 test sets of 50 groups, each group a case and its 9 nearest neighbours:")
print(f"  X2 averages {X.mean():.1f}; rejected at 0.05 using 2 df {np.mean(chi2.sf(X, 2) <= 0.05):.4f}")
print(f"  errors per test set vary with variance {e.sum(axis=1).var():.0f}; independent cases would give {500 * right.mean() * (1 - right.mean()):.0f}")
print(f"  the 95% interval for the accuracy holds the world's {right.mean():.5f} in {inside.mean():.4f} of them")`;

const codeThreeLib = `from scipy.stats import binom, chisquare
from sklearn.neighbors import NearestNeighbors

wrong = ~right
def blocks(e):                                # observed and expected blocks with 0, 1, 2 and 3+ errors
    p = e.sum(axis=-1, keepdims=True) / (10 * e.shape[-1])
    O = np.stack([(e == 0).sum(-1), (e == 1).sum(-1), (e == 2).sum(-1), (e >= 3).sum(-1)], axis=-1)
    E = e.shape[-1] * np.concatenate([binom.pmf([0, 1, 2], 10, p), binom.sf(2, 10, p)], axis=-1)
    return O, E, p

e = wrong[test].reshape(50, 10).sum(axis=1)
O, E, p = blocks(e)
r = chisquare(O, E, ddof=1)                   # ddof=1: one parameter, p, was estimated from these counts
print(f"your test set: {e.sum()} errors, so p = {p[0]:.3f}; blocks of 10 with 0, 1, 2 and 3+ errors")
print(f"  observed {O}, expected {np.round(E, 2)}")
print(f"  X2 = {r.statistic:.3f}; 4 categories - 1 - 1 estimated = 2 df, p = {r.pvalue:.4f}")

rng = np.random.default_rng(17)
O, E, _ = blocks(wrong[rng.integers(0, N, (4000, 50, 10))].sum(axis=2))
print("4,000 fresh test sets of 500 cases drawn one at a time:")
print(f"  X2 averages {chisquare(O, E, axis=1).statistic.mean():.2f}; rejected at 0.05 using 2 df"
      f" {np.mean(chisquare(O, E, ddof=1, axis=1).pvalue <= 0.05):.4f}, using 3 df {np.mean(chisquare(O, E, axis=1).pvalue <= 0.05):.4f}")

near = NearestNeighbors(n_neighbors=10).fit(X_world)
_, groups = near.kneighbors(X_world[rng.integers(0, N, 400 * 50)])
e = wrong[groups].sum(axis=1).reshape(400, 50)
O, E, _ = blocks(e)
res = chisquare(O, E, ddof=1, axis=1)
acc = 1 - e.sum(axis=1) / 500
inside = np.abs(acc - right.mean()) <= 1.96 * np.sqrt(acc * (1 - acc) / 500)
print("400 test sets of 50 groups, each group a case and its 9 nearest neighbours:")
print(f"  X2 averages {res.statistic.mean():.1f}; rejected at 0.05 using 2 df {np.mean(res.pvalue <= 0.05):.4f}")
print(f"  errors per test set vary with variance {e.sum(axis=1).var():.0f}; independent cases would give {500 * right.mean() * (1 - right.mean()):.0f}")
print(f"  the 95% interval for the accuracy holds the world's {right.mean():.5f} in {inside.mean():.4f} of them")`;

const outThree = `your test set: 88 errors, so p = 0.176; blocks of 10 with 0, 1, 2 and 3+ errors
  observed [ 9 11 18 12], expected [ 7.22 15.41 14.81 12.56]
  X2 = 2.415; 4 categories - 1 - 1 estimated = 2 df, p = 0.2989
4,000 fresh test sets of 500 cases drawn one at a time:
  X2 averages 2.07; rejected at 0.05 using 2 df 0.0508, using 3 df 0.0217
400 test sets of 50 groups, each group a case and its 9 nearest neighbours:
  X2 averages 41.7; rejected at 0.05 using 2 df 0.9975
  errors per test set vary with variance 296; independent cases would give 66
  the 95% interval for the accuracy holds the world's 0.84293 in 0.5975 of them`;
