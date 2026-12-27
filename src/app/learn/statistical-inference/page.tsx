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
import SamplingLab from "@/components/labs/SamplingLab";
import { INFERENCE_SETUP } from "@/lib/runtimeSetup";
import { SAMPLING_PROBLEMS } from "@/content/inference/sampling";

const r = String.raw;
export const metadata = {
  title: "Every score is a sample — Manifold",
  description:
    "A model's test score is one draw from a distribution of scores it could have got. This page builds a world of 100,000 future cases where the true accuracy is known, draws thousands of test sets from it, and derives the spread of the score — the standard error — from first principles. Four worked examples, then thirteen problems with complete solutions, in three bands.",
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

export default function EveryScoreIsASamplePage() {
  return (
    <article>
      <LessonHeader
        chips={["Statistical inference", "Core idea"]}
        title={<>Every score is a sample</>}
        intro={<>Your model scores 0.824 on the test set. What you actually want to know is how it will do on the
          cases it has not seen yet, and the test set is only a handful of those, picked at random. Pick a
          different handful and you get a different score. This track is about reasoning from the one score you
          have to the number you want, and this page is about the first fact that makes that possible: how far a
          score can wander from the truth just by chance.</>}
      />

      <div className="lesson">
        <h2>A number with a world behind it</h2>
        <p>
          Every number used to judge a model was computed on a sample. Accuracy on a held-out set, an AUC, the
          mean of five cross-validation folds, the lift in an A/B test: each one comes from a few hundred or a few
          thousand cases that happened to be collected, standing in for the millions that will arrive later. The
          number you report is a fact about the cases you have. The number you care about is a fact about the
          cases you will meet. <strong>Statistical inference</strong> is the reasoning that connects the two,
          and it answers three practical questions you will face on every project: how sure can I be of this
          score, is this model really better than that one, and how much test data do I need?
        </p>
        <p>
          All three rest on one idea, and it is easiest to see in a world where the answer is known.
        </p>

        <h2>A world you can see</h2>
        <p>
          With real data you never see the whole population, only your sample, so you can never check how far
          your score landed from the truth. So this track builds a world on purpose. It has{" "}
          <strong>100,000 future cases</strong> for a binary classifier, and a logistic regression trained on
          2,000 other cases from the same source. Because the whole world is in memory, the number nobody normally
          gets to see is one line of code away: the model is right on 84,293 of the 100,000 cases, so its{" "}
          <em>true</em> accuracy is 0.84293. Then the run draws what a real team gets: 500 cases at random, the
          test set.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeWorld} />
        <CodeOutput>{outWorld}</CodeOutput>

        <p>
          Your test set says <strong>0.824</strong>. Four other teams, drawing their own 500 the same way, get
          0.860, 0.826, 0.822 and 0.860. Nobody did anything wrong. It is the same model on the same kind of
          data, and the scores span almost four points because each team got a different random 500. The
          truth, 0.843, is not any of them.
        </p>
        <p>
          That spread is not a defect of small test sets that bigger ones remove. Every test set of any size has
          it, only less of it. And it has a precise size, which you can work out without ever seeing the world.
          That is what makes inference possible.
        </p>

        <div style={statement}>
          <p style={{ marginTop: 0 }}>
            <strong>Population</strong>: every case the model will meet. A <strong>parameter</strong> is a
            fixed number describing it, like the true accuracy <M>p</M>. It is unknown, and it does not change.
          </p>
          <p>
            <strong>Sample</strong>: the cases you actually have, drawn at random from the population. A{" "}
            <strong>statistic</strong> is a number computed from the sample, like the test score{" "}
            <M>{String.raw`\hat p`}</M>. It changes with every sample.
          </p>
          <p>
            <strong>Sampling distribution</strong>: how a statistic spreads over all the samples you could have
            drawn. Its standard deviation is the <strong>standard error</strong>. For an accuracy on{" "}
            <M>n</M> cases,
          </p>
          <MathBlock>{String.raw`\mathrm{SE}(\hat p) = \sqrt{\frac{p(1-p)}{n}}.`}</MathBlock>
        </div>

        <h2>Draw it a thousand times</h2>
        <p>
          Five test sets is a rumour; a thousand is a picture. The lab below holds 1,000 real test sets drawn
          from the world at each of seven sizes. Every draw adds that test set&rsquo;s score to a histogram, and
          the histogram that builds up is the score&rsquo;s sampling distribution: the full list of numbers your
          evaluation could have reported, with how often each one comes up.
        </p>

        <PredictPrompt
          accent={MINT}
          prompt={<>With 500 cases per test set the scores spread out by about 0.016 either side of the truth. Go
            to 2,000 cases, four times the data. What happens to the spread?</>}
          options={["It shrinks to a quarter", "It halves", "It shrinks by a little, maybe 10–20%", "It stays about the same"]}
          nudge="Locked in. Draw all 1,000 at 500 cases, then switch to 2,000 and compare."
        />

        <LabFrame
          accent={MINT}
          tryThis={<>Draw a few test sets one at a time at 500 cases and watch each score land. Then draw all
            1,000, and switch sizes: 50, then 2,000, then 5,000. Compare the histogram&rsquo;s width with the bracket
            above it.</>}
          insight={<>The histogram is centred on the truth at every size, so a test score is not biased up or
            down. It is only noisy, and the noise shrinks as the test set grows, but slowly: four times the cases
            halves the spread, and the bracket predicted the spread before a single test set was drawn.</>}
        >
          <SamplingLab />
        </LabFrame>

        <p>
          Two things are true at every size, and both are worth saying plainly. The histogram is{" "}
          <strong>centred on the truth</strong>: on average over all the test sets you could draw, the score is
          exactly the true accuracy. Statisticians call such a statistic <em>unbiased</em>. And the histogram has
          a <strong>width that depends only on <M>n</M> and <M>p</M></strong>: it is the same width whichever
          world it came from, as long as the accuracy and the test-set size are the same. That second fact is
          the one inference runs on.
        </p>

        <h2>Where the 0.016 comes from</h2>
        <p>
          A test score is an average. Give each case in the test set an indicator that is 1 if the model gets it
          right and 0 if not; the accuracy is the mean of those indicators. Each indicator is a coin that lands 1
          with probability <M>p</M>, and the <Link href="/learn/math-foundations/expectation-and-variance" style={link}>variance</Link>{" "}
          of such a coin is <M>{String.raw`p(1-p)`}</M>. Averaging <M>n</M> independent coins divides the variance by{" "}
          <M>n</M>, so
        </p>
        <MathBlock>{String.raw`\begin{gathered} \operatorname{Var}(\hat p) = \frac{p(1-p)}{n}, \\ \mathrm{SE}(\hat p) = \sqrt{\frac{p(1-p)}{n}} = \sqrt{\frac{0.84293 \times 0.15707}{500}} = 0.0163. \end{gathered}`}</MathBlock>
        <p>
          That is the bracket in the lab. The code below checks it the slow way, drawing 1,000 test sets at four
          sizes and measuring how much their scores actually spread, next to the formula. The library tab gets
          the exact spread from <code>scipy</code> without simulating anything.
        </p>

        <CodeBlock setup={INFERENCE_SETUP} fromScratch={codeDraws} withLibrary={codeDrawsLib} />
        <CodeOutput label="output · from scratch, then with a library">{`${outDraws}\n\n${outDrawsLib}`}</CodeOutput>

        <p>
          The mean score sits within a thousandth of the truth at every size. The measured spread is within
          0.0002 of the formula at 50, 200 and 2,000 cases, and lands 4% under it at 500. The spread of 1,000
          draws is itself an estimate with some wobble of its own, and the exact answer in the second table
          (0.0162) sits between the two. The exact figures are never above the formula, and at some sizes a hair
          below it, because the test set is drawn <em>without replacement</em>: once a case is in your test set it cannot be drawn again, which
          very slightly reduces the spread. The correction is a factor of{" "}
          <M>{String.raw`\sqrt{(N-n)/(N-1)}`}</M>, which is 0.9975 for 500 cases from 100,000, and the derivation
          at the bottom of this page shows where it comes from. Unless the test set is a sizeable fraction of
          everything there is, ignore it.
        </p>

        <h2>The square-root law</h2>
        <p>
          The standard error falls as <M>{String.raw`1/\sqrt{n}`}</M>, not as <M>{String.raw`1/n`}</M>. That one
          fact drives most of the practical decisions in this track, so it is worth feeling its weight. To halve
          the noise you need four times the cases. To cut it by ten you need a hundred times. Precision is sold at
          a quadratic price.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14, minWidth: 420 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}>
                <th style={th}>test cases</th><th style={th}>standard error at p = 0.843</th><th style={th}>first decimal the noise reaches</th>
              </tr>
            </thead>
            <tbody>
              {SQRT_LAW.map((r, i) => (
                <tr key={r[0]} style={{ borderBottom: i < SQRT_LAW.length - 1 ? "1px solid var(--border)" : undefined }}>
                  <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{r[0]}</td>
                  <td style={{ ...td, fontFamily: "ui-monospace, monospace" }}>{r[1]}</td>
                  <td style={{ ...td, color: "var(--muted)" }}>{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Read the last column against how scores usually get reported. On a test set of 500, an accuracy written
          as 0.8240 has one digit you can trust, one that is shaky, and two that are pure noise. A leaderboard
          that ranks models 0.003 apart on a few thousand cases is often ranking luck. Neither is a reason not to report the number. Both are
          reasons to report it with its standard error, which is what the rest of this track learns to do
          properly.
        </p>

        <h2>But you don&rsquo;t know p</h2>
        <p>
          There is an obvious problem with the formula: it needs the true accuracy <M>p</M>, which is the thing
          you were trying to find out. The fix is to put your estimate in its place. From your test set,{" "}
          <M>{String.raw`\hat p = 0.824`}</M>, so the <strong>estimated standard error</strong> is
        </p>
        <MathBlock>{String.raw`\widehat{\mathrm{SE}} = \sqrt{\frac{\hat p(1-\hat p)}{n}} = \sqrt{\frac{0.824 \times 0.176}{500}} = 0.0170,`}</MathBlock>
        <p>
          against the true 0.0163. It is off by a few per cent, because <M>{String.raw`p(1-p)`}</M> changes slowly
          when <M>p</M> moves a little. That is good enough to work with, and it is what every interval and test
          later in the track does. The cost of plugging in is real but small, and chapter 3 deals with it exactly.
        </p>

        <Callout color={MINT} title="A standard error only measures the luck of the draw">
          <p>
            Everything above assumes the test set was drawn at random from the cases the model will meet. The
            standard error measures how much a score moves between such draws. It knows nothing about whether you
            drew from the right place.
          </p>
          <p style={{ marginBottom: 0 }}>
            The <Link href="/learn/message-routing-capstone" style={link}>message-routing capstone</Link> is the
            cautionary case. A linear SVM scored 0.925 on a random split of its posts, and five different random
            splits agreed to within 0.007, so the sampling noise was tiny. On the posts the router would actually
            meet it scored 0.824. The random split was a precise measurement of the wrong population, and no
            standard error could have shown it. Inference tells you how much to trust a number{" "}
            <em>given</em> a fair sample; deciding what a fair sample is happens before any of it, in{" "}
            <Link href="/learn/message-routing-capstone/the-split" style={link}>how you split the data</Link>.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>
          Each one is done in full, in the same shape: what the problem is really asking, which move to make{" "}
          <em>and why that one</em>, the steps, and then an independent way to believe the answer. Try each before
          opening it. Thirty seconds of your own attempt changes what you get from the solution.
        </p>

        <Worked
          n={1}
          verify="0.015, 2"
          title="The standard error of an accuracy"
          technique="a score is a mean of indicators, so SE = √(p(1 − p)/n); then measure distances in SEs"
          given={<>A model whose true accuracy is 0.90 is scored on 400 test cases drawn at random. What is the
            standard error of its score? A colleague reports 0.93 for it on their own 400 cases; how many standard
            errors is that from the truth?</>}
          read={<>Two questions. The first is the formula. The second asks you to use the standard error as a
            ruler, which is what it is for: a raw gap of 0.03 means nothing until you know how big a typical gap
            is.</>}
          plan={<>Plug into <M>{String.raw`\sqrt{p(1-p)/n}`}</M> with the true <M>p</M>, since it is given, then
            divide the gap by the standard error. <em>The alternative</em>, working in counts, gives the same
            answer and makes a good check: 400 cases at 0.9 is 360 right on average.</>}
          parts={[
            {
              title: <>The standard error</>,
              steps: [
                { do: <>Put the true accuracy and the number of cases into the formula.</>, math: r`\text{SE} = \sqrt{\frac{0.9 \cdot 0.1}{400}}` },
                { do: <>Take the root above and below.</>, math: r`\frac{\sqrt{0.09}}{\sqrt{400}} = \frac{0.3}{20} = 0.015` },
              ],
              so: <>0.015</>,
            },
            {
              title: <>How far away is 0.93?</>,
              steps: [
                { do: <>Find the gap.</>, math: r`0.93 - 0.90 = 0.03` },
                { do: <>Measure it in standard errors: divide.</>, math: r`\frac{0.03}{0.015} = 2` },
              ],
              so: <>2 standard errors</>,
            },
          ]}
          answer={<>The standard error is 0.015, and 0.93 sits 2 standard errors above the truth.</>}
          check={<>In counts: on average <M>{String.raw`0.9 \times 400 = 360`}</M> right, with standard deviation{" "}
            <M>{String.raw`\sqrt{400 \times 0.9 \times 0.1} = 6`}</M>. A score of 0.93 is 372 right, 12 above
            360, which is two of those 6s. Same answer on the other scale.</>}
          trap={<>Reading 0.93 against 0.90 as &ldquo;three points better&rdquo; and stopping there. Three points
            on 400 cases is two standard errors; the same three points on 40 cases would be well under one, and
            on 40,000 cases would be twenty. The raw gap is not a measure of anything until it is divided by the
            standard error.</>}
        />

        <Worked
          n={2}
          verify="5376"
          title="Buying precision"
          technique="solve the SE formula for n; precision costs the square of what you hope"
          given={<>A model is about 84% accurate, and on 500 cases its score has a standard error of
            about 0.0164. The team wants to report it with a standard error of 0.005. How many test cases do they
            need?</>}
          read={<>A planning question: fix the standard error, solve for the sample size.</>}
          plan={<>Square both sides of <M>{String.raw`\sqrt{p(1-p)/n} = 0.005`}</M> so the root disappears, then
            solve for <M>n</M>. <em>The tempting alternative</em> is proportional reasoning: 0.0164 is about 3.3
            times 0.005, so use 3.3 times the cases. That treats the standard error as if it fell like{" "}
            <M>{String.raw`1/n`}</M>. It falls like <M>{String.raw`1/\sqrt{n}`}</M>, so the factor has to be squared.</>}
          steps={[
            { do: <>The standard error should be 0.005. Write that down as an equation for <M>{r`n`}</M>.</>, math: r`\sqrt{\frac{0.84 \cdot 0.16}{n}} = 0.005` },
            { do: <>Square both sides, and the root is gone.</>, math: r`\frac{0.84 \cdot 0.16}{n} = 0.005^2 = 0.000025` },
            { do: <>Multiply by <M>{r`n`}</M>, and divide by 0.000025.</>, math: r`n = \frac{0.1344}{0.000025} = 5376` },
            { do: <>You can also start from where you are. The standard error has to become 3.28 times smaller.</>, math: r`\frac{0.016395}{0.005} \approx 3.28` },
            { do: <>It falls with the <em>root</em> of <M>{r`n`}</M>. So <M>{r`n`}</M> has to grow by the square of that.</>, math: r`500 \cdot \left(\frac{0.016395}{0.005}\right)^2 = 5376`, why: <>The same number, on another way.</> },
          ]}
          answer={<>5,376 test cases, more than ten times the current 500.</>}
          check={<>Back-substitute the rounded answer: <M>{String.raw`\sqrt{0.1344/5376} = \sqrt{0.000025} = 0.005`}</M>{" "}
            exactly. And the proportional guess of about 1,640 cases would give{" "}
            <M>{String.raw`\sqrt{0.1344/1640} = 0.0091`}</M>, nearly twice the target.</>}
          trap={<>Scaling the sample size by the ratio of standard errors instead of by its square. It is the most
            common planning mistake in evaluation, and it always errs the same way: the test set comes out too
            small, by exactly the factor you hoped to gain.</>}
        />

        <Worked
          n={3}
          verify="0.0059, 23.4"
          title="How many digits of a real score mean anything?"
          technique="plug in the estimate for p, then translate the SE into cases"
          given={<>In the <Link href="/learn/message-routing-capstone/logistic-regression" style={link}>message-routing
            capstone</Link>, a complement naive Bayes baseline routes 3,311 of 3,966 new threads to the right forum:
            a score of 0.8348. What is its estimated standard error, how many threads is that, and how should the
            score be reported?</>}
          read={<>A real score on a real test set, with no world to consult. So <M>p</M> is unknown and has to be
            estimated, and &ldquo;how should it be reported&rdquo; is a question about which digits are
            signal.</>}
          plan={<>Use the plug-in standard error, <M>{String.raw`\hat p`}</M> in place of <M>p</M>, which is fine on
            a test set this large because <M>{String.raw`p(1-p)`}</M> barely moves near 0.83. Then multiply by{" "}
            <M>n</M> to turn a fraction into a count of threads, which is often the more honest unit to think
            in.</>}
          parts={[
            {
              title: <>The standard error</>,
              steps: [
                { do: <>Find the score first.</>, math: r`\hat p = \frac{3311}{3966} = 0.83485` },
                { do: <>You don’t know the true accuracy. So use the score in its place.</>, math: r`\sqrt{\frac{0.83485 \cdot 0.16515}{3966}} = 0.0059` },
              ],
              so: <>0.0059</>,
            },
            {
              title: <>In threads</>,
              steps: [
                { do: <>Multiply by the number of threads. (Take the root’s exact value, 0.005896.)</>, math: r`0.005896 \cdot 3966 = 23.4`, why: <>Another random set of 3,966 threads would typically give a count about 23 away from 3,311.</> },
              ],
              so: <>About 23 threads</>,
            },
            {
              title: <>How to report it</>,
              steps: [
                { do: <>The standard error already changes the third decimal. So a fourth one means nothing.</> },
              ],
              so: <>0.835 ± 0.006, or just “about 83.5%”</>,
            },
          ]}
          answer={<>The standard error is about 0.006, or 23 threads. Report the score as 0.835 ± 0.006, or just
            as &ldquo;about 83.5%&rdquo;. The third decimal is already within the noise, and a fourth carries none.</>}
          check={<>A rough bound with no arithmetic: the standard error of any accuracy on <M>n</M> cases is at most{" "}
            <M>{String.raw`1/(2\sqrt n)`}</M>, which for 3,966 is <M>{String.raw`1/126 \approx 0.008`}</M>. Our 0.0059
            is below it, as it must be, and in the right neighbourhood.</>}
          trap={<>Using this standard error to judge whether a <em>second</em> model, scored on the same 3,966
            threads, is better. Two models on the same cases tend to be right and wrong together, so the gap
            between their scores is much less noisy than either score alone. The capstone found settings of
            its logistic regression, from C = 3 to C = 1000, all within eight threads of each other: a third of one
            standard error, but that ruler is the wrong one for a paired comparison. Chapter 5 builds the right one.</>}
        />

        <Worked
          n={4}
          verify="2500, 900"
          title="Planning before you know the accuracy"
          technique="the worst case of p(1 − p) is 1/4, at p = 1/2; a known bound on p tightens it"
          given={<>You are building the test set before any model exists, and you want the standard error of the
            eventual accuracy to be at most 0.01 whatever that accuracy is. How many cases? And how many if you
            are sure the accuracy will be at least 0.9?</>}
          read={<>The formula needs <M>p</M>, which does not exist yet. &ldquo;Whatever it is&rdquo; means the
            guarantee has to survive the least favourable <M>p</M>.</>}
          plan={<>Find the largest value <M>{String.raw`p(1-p)`}</M> can take, and size the test set for that.{" "}
            <em>The slow alternative</em> is to tabulate the required <M>n</M> at <M>p</M> = 0.5, 0.6, 0.7, … and
            take the biggest. It works, but it hides the reason, and the reason is what makes the second part
            immediate.</>}
          parts={[
            {
              title: <>Whatever the accuracy will be</>,
              steps: [
                { do: <>The formula has <M>{r`p(1 - p)`}</M> in it. Find out how large that can get. Try a few values.</>, math: r`\begin{array}{c|ccccc} p & 0.5 & 0.6 & 0.7 & 0.8 & 0.9 \\ \hline p(1 - p) & 0.25 & 0.24 & 0.21 & 0.16 & 0.09 \end{array}`, why: <>It’s largest at one half, where it’s 0.25. The farther away, the smaller.</> },
                { do: <>Use the worst case, and ask for a standard error of at most 0.01.</>, math: r`\sqrt{\frac{0.25}{n}} \le 0.01` },
                { do: <>Square, and solve for <M>{r`n`}</M>.</>, math: r`n \ge \frac{0.25}{0.01^2} = 2500` },
              ],
              so: <>2,500 cases</>,
            },
            {
              title: <>If it’s at least 0.9</>,
              steps: [
                { do: <>From 0.9 on, <M>{r`p(1 - p)`}</M> only gets smaller. So the worst case is 0.9 itself.</>, math: r`0.9 \cdot 0.1 = 0.09` },
                { do: <>Put it in.</>, math: r`n \ge \frac{0.09}{0.01^2} = 900` },
              ],
              so: <>900 cases</>,
            },
          ]}
          answer={<>2,500 cases with no knowledge of the accuracy; 900 if it is known to be at least 0.9.</>}
          check={<>A useful one-liner falls out: on <M>n</M> cases the standard error is never more than{" "}
            <M>{String.raw`1/(2\sqrt n)`}</M>. At 2,500 cases that is <M>{String.raw`1/100 = 0.01`}</M>, which is
            the first answer read backwards.</>}
          trap={<>Planning with the accuracy you hope for. A test set sized for 0.9 gives a standard error of
            0.016 if the model turns out to be 0.6 accurate, and early models usually disappoint. Planning for
            the worst case costs at most a factor of <M>{String.raw`0.25/0.09 \approx 2.8`}</M> in data here, and
            it can never be wrong.</>}
        />

        <Practice
          problems={SAMPLING_PROBLEMS}
          accent={MINT}
          intro={<>Thirteen, in three bands. Work the first band until it is boring, because the second and third
            assume it is. Every problem has a complete solution, not just an answer, and the third band has
            progressive hints: the first says where to look, the second names the move. Take the first hint early
            and the second one late, because spotting the structure is the skill being drilled.</>}
        />

        <h2>What the third band is testing</h2>
        <p>
          In each of the last four problems the direct route exists and is a trap. You can tabulate accuracies
          for problem 10, compute a standard error for problem 11, take square roots for problem 12 and work out
          the variance of an average of ten correlated scores for problem 13. Each takes several minutes and
          invites a slip. Each was built so that noticing one structural fact collapses it to a line:
        </p>
        <ul style={{ lineHeight: 1.75 }}>
          <li>
            <strong>A worst case has a location.</strong> <M>{String.raw`p(1-p)`}</M> peaks at 1/2, so &ldquo;for
            any accuracy&rdquo; means &ldquo;at 1/2&rdquo;, and a known range for <M>p</M> means &ldquo;at the end
            nearest 1/2&rdquo;. The one-liner <M>{String.raw`\mathrm{SE} \le 1/(2\sqrt n)`}</M> answers most
            planning questions in your head.
          </li>
          <li>
            <strong>Counts are whole numbers.</strong> An accuracy on <M>n</M> cases is <M>k/n</M>. Before
            arguing about whether a reported number is plausible, check that it is possible.
          </li>
          <li>
            <strong>Compare variances, not standard errors.</strong> Any question about equal or relative
            precision is a question about <M>{String.raw`p(1-p)/n`}</M>, and the square roots never need to
            appear.
          </li>
          <li>
            <strong>Only new cases carry new information.</strong> Repeating an evaluation on the same cases, or
            averaging over anything that is not a fresh draw of cases, leaves the test-set noise exactly where it
            was.
          </li>
        </ul>

        <Proof title="the mean and spread of a test score, with and without replacement">
          <p>
            Number the test cases <M>{String.raw`1, \dots, n`}</M> and let <M>{String.raw`I_i`}</M> be 1 if the model
            is right on case <M>i</M> and 0 if not. The score is{" "}
            <M>{String.raw`\hat p = \frac1n \sum_i I_i`}</M>. If each case is a random draw from a population where
            a fraction <M>p</M> are right, then <M>{String.raw`P(I_i = 1) = p`}</M>, so{" "}
            <M>{String.raw`\mathbb E[I_i] = p`}</M> and, since <M>{String.raw`I_i^2 = I_i`}</M>,
          </p>
          <MathBlock>{String.raw`\operatorname{Var}(I_i) = \mathbb E[I_i^2] - \mathbb E[I_i]^2 = p - p^2 = p(1-p).`}</MathBlock>
          <p>
            Linearity of expectation needs no independence at all:{" "}
            <M>{String.raw`\mathbb E[\hat p] = \frac1n \sum_i p = p`}</M>. The score is unbiased however the cases
            were drawn, as long as each one is a fair draw. For the variance, expand the sum:
          </p>
          <MathBlock>{String.raw`\operatorname{Var}\Big(\sum_i I_i\Big) = \sum_i \operatorname{Var}(I_i) + \sum_{i \ne j} \operatorname{Cov}(I_i, I_j).`}</MathBlock>
          <p>
            <strong>With replacement</strong>, or from an effectively infinite population, the draws are
            independent, every covariance is zero, and the sum is <M>{String.raw`n\,p(1-p)`}</M>. Dividing by{" "}
            <M>{String.raw`n^2`}</M> gives <M>{String.raw`\operatorname{Var}(\hat p) = p(1-p)/n`}</M>.
          </p>
          <p>
            <strong>Without replacement</strong> from a population of <M>N</M> cases with <M>K</M> right (so{" "}
            <M>{String.raw`p = K/N`}</M>), two different test cases are not independent: if the first is a
            right one, there is one fewer right case left for the second. Exactly,
          </p>
          <MathBlock>{String.raw`\begin{aligned} \operatorname{Cov}(I_i, I_j) &= \frac{K}{N}\cdot\frac{K-1}{N-1} - \frac{K^2}{N^2} = \frac{K(K-N)}{N^2(N-1)} = -\frac{p(1-p)}{N-1}. \end{aligned}`}</MathBlock>
          <p>There are <M>{String.raw`n(n-1)`}</M> ordered pairs, so</p>
          <MathBlock>{String.raw`\operatorname{Var}\Big(\sum_i I_i\Big) = n\,p(1-p) - \frac{n(n-1)\,p(1-p)}{N-1} = n\,p(1-p)\,\frac{N-n}{N-1}.`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            Divide by <M>{String.raw`n^2`}</M> and take the root:{" "}
            <M>{String.raw`\mathrm{SE}(\hat p) = \sqrt{p(1-p)/n}\cdot\sqrt{(N-n)/(N-1)}`}</M>. The second factor is
            the <strong>finite-population correction</strong>. It is 1 when <M>{String.raw`n = 1`}</M>, it is 0
            when <M>{String.raw`n = N`}</M> (sample everything and the score is the truth, with no noise left), and
            for 500 cases out of 100,000 it is 0.9975, which is why the exact column in the library output sits
            just under the formula. A count of right cases drawn this way follows the{" "}
            <strong>hypergeometric</strong> distribution, which is the one <code>scipy</code> was asked about.
          </p>
        </Proof>

        <Callout color={MINT} title="Where this goes next">
          <p style={{ marginBottom: 0 }}>
            The standard error says how far a score typically lands from the truth. Turning that into a statement
            you can act on needs two more things: the <em>shape</em> of the sampling distribution, which the lab
            already hints is a bell (chapter 2 makes that exact), and a way to run the logic backwards, from
            the one score you have to a range for the truth (chapter 3) or a verdict on a claim (chapter 4). The
            next page steps back to the most basic statistics of all, the centre and spread of a sample, because
            the standard error of anything that is not an accuracy is built from them.
          </p>
        </Callout>

        <Backlinks
          label="Builds on"
          items={[
            { label: "Expectation & variance", href: "/learn/math-foundations/expectation-and-variance" },
            { label: "The law of large numbers & the CLT", href: "/learn/math-foundations/lln-and-clt" },
          ]}
        />
        <Backlinks
          label="Used by"
          items={[
            { label: "Confidence intervals for coefficients", href: "/learn/linear-regression/confidence-intervals" },
            { label: "Cross-validation", href: "/learn/model-selection/cross-validation" },
            { label: "Message-routing capstone", href: "/learn/message-routing-capstone" },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/math-foundations", label: "Math foundations" }}
          next={{ href: "/learn/statistical-inference/describing-a-sample", label: "Describing a sample: centre and spread" }}
        />
      </div>
    </article>
  );
}

// The table is computed, not typed: SE = sqrt(p(1-p)/n) at the world's true accuracy, and the first
// decimal place where one standard error is at least one unit, with roughly how many units it is.
const P_TRUE = 84293 / 100000;
const ORDINAL = ["", "first", "second", "third", "fourth", "fifth"];
const SQRT_LAW: [string, string, string][] = [100, 500, 2000, 10000, 100000].map((n) => {
  const se = Math.sqrt((P_TRUE * (1 - P_TRUE)) / n);
  const place = Math.floor(-Math.log10(se)) + 1;
  const units = Math.round(se * 10 ** place);
  return [n.toLocaleString("en-US"), se.toPrecision(2), `the ${ORDINAL[place]}, by about ±${units}`];
});

const th: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", fontWeight: 500, color: "var(--muted)", fontSize: 12.5 };
const td: React.CSSProperties = { padding: "8px 14px 8px 0", color: "var(--ink)", verticalAlign: "top", fontSize: 13.5 };

const codeWorld = `# The world is in memory, so the number nobody normally gets to see is one line away.
p = right.mean()
print(f"the truth: right on {right.sum():,} of {N:,} future cases = {p:.5f}")
print()

# Your test set: 500 cases drawn at random from the world.
k = right[test].sum()
print(f"your test set:     {k} of 500 right = {k / 500:.3f}")

# Four other teams draw their own 500, the same way.
for team in (1, 2, 3, 4):
    theirs = np.random.default_rng(100 + team).choice(N, size=500, replace=False)
    k = right[theirs].sum()
    print(f"team {team}'s test set: {k} of 500 right = {k / 500:.3f}")`;

const outWorld = `the truth: right on 84,293 of 100,000 future cases = 0.84293

your test set:     412 of 500 right = 0.824
team 1's test set: 430 of 500 right = 0.860
team 2's test set: 413 of 500 right = 0.826
team 3's test set: 411 of 500 right = 0.822
team 4's test set: 430 of 500 right = 0.860`;

const codeDraws = `# Draw 1,000 test sets at each size and watch how far the score wanders.
rng = np.random.default_rng(1)
p = right.mean()

print("    n   mean of 1,000 scores   their sd   sqrt(p(1-p)/n)")
for n in (50, 200, 500, 2000):
    scores = np.array([right[rng.choice(N, size=n, replace=False)].mean() for _ in range(1000)])
    se = np.sqrt(p * (1 - p) / n)
    print(f"{n:>5}   {scores.mean():>20.4f}   {scores.std():>8.4f}   {se:>14.4f}")`;

const outDraws = `    n   mean of 1,000 scores   their sd   sqrt(p(1-p)/n)
   50                 0.8421     0.0514           0.0515
  200                 0.8426     0.0256           0.0257
  500                 0.8430     0.0156           0.0163
 2000                 0.8429     0.0079           0.0081`;

const codeDrawsLib = `from scipy import stats

# The number right on n cases drawn from the world without replacement is hypergeometric:
# n draws from N cases, K of them "right". scipy knows its spread exactly, no simulation needed.
K = right.sum()
p = K / N

print("    n   exact sd of the score   sqrt(p(1-p)/n)")
for n in (50, 200, 500, 2000):
    exact = stats.hypergeom(N, K, n).std() / n
    print(f"{n:>5}   {exact:>21.4f}   {np.sqrt(p * (1 - p) / n):>14.4f}")`;

const outDrawsLib = `    n   exact sd of the score   sqrt(p(1-p)/n)
   50                  0.0514           0.0515
  200                  0.0257           0.0257
  500                  0.0162           0.0163
 2000                  0.0081           0.0081`;
