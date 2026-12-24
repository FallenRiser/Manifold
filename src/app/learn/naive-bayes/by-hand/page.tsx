import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable } from "@/components/dbDraw";
import { NaiveScoreLab } from "@/components/labs/NaiveScoreLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { NAIVE_BAYES_PROBLEMS } from "@/content/learning/naiveBayes";

export const metadata = {
  title: "Naive Bayes by hand — Manifold",
  description:
    "Count, divide, multiply: a classifier you can run on paper. Scores from a table, smoothing, missing values, how many numbers the model needs, the version for measurements, and when its boundary is a straight line. A lab, four worked examples and a graded problem set.",
};

const PINK = "var(--c-classification)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function NaiveBayesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Core idea"]}
        title={<>Naive Bayes by hand</>}
        intro={<>Ten parcels, four of them late. It snowed for three of those four. Now it&rsquo;s snowing again, and your parcel is heavy. Will it be late? You can work that out by counting.</>}
      />

      <div className="lesson">
        <h2>Count, divide, multiply</h2>
        <RowTable cols="sky weight result" rows="snow heavy late | snow heavy late | snow light late | dry light late | snow light on_time | dry heavy on_time | dry heavy on_time | dry light on_time | dry light on_time | dry light on_time" accent={PINK} />
        <p>
          Give each class a <strong>score</strong>. Start with its share of all rows. Then multiply by the share of each feature value <em>inside that class</em>. Of the 4 late parcels, 3 had snow and 2 were heavy. Of the 6 that came on time, 1 had snow and 2 were heavy:
        </p>
        <MathBlock>{r`\text{late:}\ \ \tfrac4{10} \cdot \tfrac34 \cdot \tfrac24 = 0.15, \qquad \text{on time:}\ \ \tfrac6{10} \cdot \tfrac16 \cdot \tfrac26 = \tfrac1{30} \approx 0.033.`}</MathBlock>
        <p>
          Late wins. If you want a probability, divide by the sum of the scores: <M>{r`\frac{0.15}{0.15 + 0.033} \approx 0.82`}</M>. So if you say &ldquo;late&rdquo;, you&rsquo;re wrong with the remaining
          probability, 0.18. That&rsquo;s the whole method, and training it means counting.
        </p>

        <h2>Why that&rsquo;s allowed, and what&rsquo;s naive about it</h2>
        <p>
          You want the probability of a class, given the features. <Link href="/learn/math-foundations/bayes" style={link}>Bayes&rsquo; rule</Link> turns it round:
        </p>
        <MathBlock>{r`P(\text{late} \mid \text{snow, heavy}) = \frac{P(\text{late})\,P(\text{snow, heavy} \mid \text{late})}{P(\text{snow, heavy})}.`}</MathBlock>
        <p>
          The number below is the same for every class, so you can ignore it when you compare. What&rsquo;s left needs the share of the <em>combination</em> snow and heavy among the late parcels. With many features, hardly any combination appears often enough to count. So
          the method makes one bold assumption: <strong>inside each class, the features are independent</strong>. Then the share of the combination is the product of the single shares.
        </p>
        <p>
          That&rsquo;s the naive part. It says <em>inside each class</em>, not overall. Snow and lateness may be closely related. But among the late parcels, knowing about the snow should tell you nothing about the weight.
        </p>

        <PredictPrompt
          accent={PINK}
          prompt={<>No spam message in your training data ever contained the word &ldquo;meeting&rdquo;. A new message contains it, along with &ldquo;free&rdquo; and &ldquo;prize&rdquo;, two typical spam words. What does the spam score become?</>}
          options={["A bit smaller than without “meeting”", "Exactly 0", "It stays the same", "Larger, because the word is new"]}
          nudge="Locked in. Switch the three words on in the lab, one after the other."
        />

        <LabFrame
          accent={PINK}
          tryThis={<>Switch on &ldquo;prize&rdquo;, and see what happens to the normal messages. Then switch on &ldquo;meeting&rdquo; as well. Which class wins now? At last, add 1 to every count.</>}
          insight={<>A single 0 in a product makes everything 0. It takes one word that a class has never seen, and no other word can save that class any more. With &ldquo;prize&rdquo; and &ldquo;meeting&rdquo; together, both classes are out. Add 1 to every count, and rare becomes &ldquo;unlikely&rdquo; and
            not &ldquo;impossible&rdquo;. Add a lot more, and the real counts drown.</>}
        >
          <NaiveScoreLab />
        </LabFrame>

        <h2>Smoothing: never say never</h2>
        <p>
          Three yes out of three doesn&rsquo;t mean &ldquo;always&rdquo;, and none out of four doesn&rsquo;t mean &ldquo;never&rdquo;. So pretend that you&rsquo;ve seen each value <M>{r`\alpha`}</M> times more than you did. For a feature with <M>V</M> possible values,
        </p>
        <MathBlock>{r`\text{share} = \frac{\text{count} + \alpha}{\text{rows in the class} + \alpha V}.`}</MathBlock>
        <p>
          Below, you add <M>{r`\alpha`}</M> once for each value. That keeps the shares adding up to 1. With <M>{r`\alpha = 1`}</M> it&rsquo;s called Laplace smoothing. For texts, where you count words and not messages, take the number of words in the class below, and let{" "}
          <M>V</M> be the size of the vocabulary.
        </p>

        <h2>A missing value costs nothing</h2>
        <p>
          You don&rsquo;t know the weight of the parcel? Leave the factor out: 0.3 against 0.1. That isn&rsquo;t a trick. If you add up the scores for heavy and for light, the two shares add up to 1, and the factor is gone. When you train, count each feature over the
          rows in which it&rsquo;s known.
        </p>

        <h2>How many numbers does it need?</h2>
        <p>Count only the free ones, because shares that add up to 1 leave the last one fixed. With <M>K</M> classes, and features with <M>{r`V_1, V_2, \dots`}</M> values:</p>
        <ul>
          <li><strong>Naive Bayes:</strong> <M>{r`(K - 1) + K\,\big((V_1 - 1) + (V_2 - 1) + \dots\big)`}</M>. Features add.</li>
          <li><strong>Without the assumption:</strong> <M>{r`(K - 1) + K\,(V_1V_2\cdots - 1)`}</M>. Features multiply.</li>
        </ul>
        <p>For ten yes-or-no features and two classes, that&rsquo;s 21 against 2,047. If a book doesn&rsquo;t say whether it counts only free numbers, look at its formula.</p>

        <h2>Measurements instead of labels</h2>
        <p>
          A length has no share you could count. So describe each class by a <Link href="/learn/statistical-inference/the-standard-normal" style={link}>normal curve</Link> for each feature, with the mean and the variance of that class. The height of the curve at your value takes the place of the share:
        </p>
        <MathBlock>{r`\frac{1}{\sqrt{2\pi}\,s}\,e^{-(x - \mu)^2/(2s^2)}.`}</MathBlock>
        <p>
          That&rsquo;s two numbers for each feature and class. If both classes have the same variance, the factors in front cancel, and with equally frequent classes the nearer mean wins. The boundary is halfway.
        </p>

        <h2>When the boundary is a straight line</h2>
        <p>Take logarithms, and the product becomes a sum. For two classes, look at the logarithm of the ratio of the scores. The model says yes when it&rsquo;s positive:</p>
        <MathBlock>{r`\ln\frac{P(\text{yes})}{P(\text{no})} + \sum_j\ln\frac{P(x_j \mid \text{yes})}{P(x_j \mid \text{no})}.`}</MathBlock>
        <p>
          Each feature adds its own piece. If every piece has the form <M>{r`w_jx_j + c_j`}</M>, the boundary is linear, as in <Link href="/learn/logistic-regression/by-hand" style={link}>logistic regression</Link>. That&rsquo;s so for features that are 0 or 1, for word counts, and for normal curves
          with <em>equal</em> variances. With different variances, a term with <M>{r`x^2`}</M> is left, and the boundary bends.
        </p>

        <Callout color={PINK} title="Trust the winner, not the percentage">
          <p style={{ marginBottom: 0 }}>
            If two features say the same thing, naive Bayes counts it twice. The odds get multiplied by the same factor again, and 75% turns into 90%. The winner stays the same, and that&rsquo;s why the method classifies well in spite of its wrong assumption. But its
            &ldquo;99%&rdquo; is often right far less than 99 times out of 100.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeBayes} />
        <CodeOutput>{outBayes}</CodeOutput>
        <p>A few lines, and it&rsquo;s trained. The fractions are exact, so you can compare each one with your own. The last line has no weight, and its factor is left out.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PINK}
          verify="0.15, 1/30, 9/11, 0.75"
          title="The snowy parcel, exactly"
          technique="one factor for each known feature"
          given={<>Use the table at the top of this page. For a heavy parcel in the snow, find the score of late, the score of on time, and the probability of late. What&rsquo;s the probability if you don&rsquo;t know the weight?</>}
          read={<>The introduction, with fractions and with a missing value.</>}
          plan={<>Go through the table class by class. Never count over all ten rows, except for the shares of the classes.</>}
          steps={[
            { math: r`\tfrac25 \cdot \tfrac34 \cdot \tfrac12 = \tfrac3{20} = 0.15`, why: <>4 of 10 are late. Of those 4, 3 with snow and 2 heavy.</> },
            { math: r`\tfrac35 \cdot \tfrac16 \cdot \tfrac13 = \tfrac1{30}`, why: <>6 of 10 on time. Of those 6, 1 with snow and 2 heavy.</> },
            { math: r`\frac{3/20}{3/20 + 1/30} = \frac{9/60}{11/60} = \frac9{11}`, why: <>Same denominator first, then the sixtieths cancel.</> },
            { math: r`\tfrac25 \cdot \tfrac34 = 0.3, \qquad \tfrac35 \cdot \tfrac16 = 0.1, \qquad \tfrac{0.3}{0.4} = 0.75`, why: <>Without the weight, two factors each.</> },
          ]}
          answer={<>0.15, <M>{r`\tfrac1{30}`}</M>, then <M>{r`\tfrac9{11} \approx 0.82`}</M>, and 0.75 without the weight.</>}
          check={<>With only the snow, you can count directly: of the 4 parcels in the snow, 3 were late. That&rsquo;s 0.75 too. With one feature there&rsquo;s nothing naive about it.</>}
          trap={<>Taking the share of late among the snowy parcels, <M>{r`\tfrac34`}</M>, for the share of snow among the late ones, <M>{r`\tfrac34`}</M>. Here the two happen to be equal. For on time they&rsquo;re <M>{r`\tfrac14`}</M> and <M>{r`\tfrac16`}</M>.</>}
        />

        <Worked
          n={2}
          accent={PINK}
          verify="1/8, 5/12, 1/7"
          title="A colour that never appeared"
          technique="add 1 above, and the number of values below"
          given={<>Class A has 5 items, 3 red, 2 green and none blue. Class B has 9 items, 2 red, 3 green and 4 blue. There are only these three colours. Add 1 to every count. What&rsquo;s the share of blue in A, and in B? What&rsquo;s the probability of A for a
            blue item?</>}
          read={<>One feature with three values, and a zero.</>}
          plan={<>The shares of the classes aren&rsquo;t smoothed here: <M>{r`\tfrac5{14}`}</M> and <M>{r`\tfrac9{14}`}</M>.</>}
          steps={[
            { math: r`\frac{0 + 1}{5 + 3} = \frac18, \qquad \frac{4 + 1}{9 + 3} = \frac5{12}`, why: <>Three values, so 3 below.</> },
            { math: r`\tfrac5{14} \cdot \tfrac18 = \tfrac5{112}, \qquad \tfrac9{14} \cdot \tfrac5{12} = \tfrac{15}{56} = \tfrac{30}{112}`, why: <>The two scores.</> },
            { math: r`\frac{5}{5 + 30} = \frac17`, why: <>The common denominator cancels.</> },
          ]}
          answer={<><M>{r`\tfrac18`}</M>, <M>{r`\tfrac5{12}`}</M>, and <M>{r`\tfrac17`}</M>.</>}
          check={<>The smoothed shares in A are <M>{r`\tfrac48, \tfrac38, \tfrac18`}</M>, and they add up to 1. Without smoothing, the answer would have been 0: after five items, never a blue one, for ever.</>}
          trap={<>Adding 1 below instead of 3. Then the shares of the three colours add up to more than 1.</>}
        />

        <Worked
          n={3}
          accent={PINK}
          verify="4, 5.099, 0.75"
          title="Two bells"
          technique="compare the exponents, and add the logarithm of the shares"
          given={<>One feature is normal in both classes, with the variance 4. The mean is 2 in class A and 6 in class B. Where&rsquo;s the boundary if both are equally frequent? Where is it if A is three times as frequent as B? (<M>{r`\ln 3 \approx 1.099`}</M>.) And
            what&rsquo;s the probability of A at <M>{r`x = 4`}</M> in that second case?</>}
          read={<>The equation &ldquo;score of A = score of B&rdquo;, with equal variances.</>}
          plan={<>The factors in front are equal and cancel. Take logarithms of the rest.</>}
          steps={[
            { math: r`(x - 2)^2 = (x - 6)^2 \qquad\Rightarrow\qquad x = 4`, why: <>Equally frequent: halfway between the means.</> },
            { math: r`\ln 3 - \frac{(x - 2)^2}8 = -\frac{(x - 6)^2}8`, why: <>A has the extra factor 3. Below stands <M>{r`2s^2 = 8`}</M>.</> },
            { math: r`(x - 2)^2 - (x - 6)^2 = 8x - 32 = 8\ln 3 \qquad\Rightarrow\qquad x = 4 + \ln 3`, why: <>The squares cancel, and only a linear term is left.</> },
            { math: r`\text{at } x = 4:\quad \tfrac34`, why: <>Both bells have the same height there. So only the shares of the classes count.</> },
          ]}
          answer={<>4, then <M>{r`4 + \ln 3 \approx 5.099`}</M>, and 0.75.</>}
          check={<>The boundary moves towards the rarer class, away from the frequent one. A gets more room, as it should.</>}
          trap={<>Moving the boundary towards A because A is &ldquo;stronger&rdquo;.</>}
        />

        <Worked
          n={4}
          accent={PINK}
          verify="20, 71"
          title="How many numbers?"
          technique="free shares only"
          given={<>There are 3 classes, and three features with 2, 3 and 4 possible values. How many free probabilities does naive Bayes estimate? And how many are there without the assumption?</>}
          read={<>Counting, class by class.</>}
          plan={<>A list of <M>v</M> shares that add up to 1 has <M>{r`v - 1`}</M> free ones.</>}
          steps={[
            { math: r`3 - 1 = 2`, why: <>The shares of the classes.</> },
            { math: r`3 \cdot (1 + 2 + 3) = 18, \qquad 2 + 18 = 20`, why: <>In each class, one short list for each feature.</> },
            { math: r`2 \cdot 3 \cdot 4 = 24, \qquad 2 + 3 \cdot 23 = 71`, why: <>In each class, one long list with all combinations.</> },
          ]}
          answer={<>20 and 71.</>}
          check={<>With one feature only, both ways must give the same: <M>{r`2 + 3 \cdot 1 = 5`}</M>. They do.</>}
          trap={<>Forgetting the shares of the classes, or counting the last share of each list as well. That would be 30.</>}
        />

        <Proof title="why yes-or-no features always give a straight boundary" color={PINK}>
          <p>
            Let feature <M>j</M> be 1 with the probability <M>{r`p_j`}</M> in the class yes, and <M>{r`q_j`}</M> in the class no, all strictly between 0 and 1. The factor for a value <M>{r`x_j`}</M>, which is 0 or 1, can be written in one line:
          </p>
          <MathBlock>{r`P(x_j \mid \text{yes}) = p_j^{x_j}(1 - p_j)^{1 - x_j}.`}</MathBlock>
          <p>(Put in 1 and 0 to see it.) Do the same with <M>{r`q_j`}</M>, divide, and take the logarithm:</p>
          <MathBlock>{r`\ln\frac{P(x_j \mid \text{yes})}{P(x_j \mid \text{no})} = x_j\ln\frac{p_j}{q_j} + (1 - x_j)\ln\frac{1 - p_j}{1 - q_j}.`}</MathBlock>
          <p>
            That&rsquo;s linear in <M>{r`x_j`}</M>. Collect what multiplies <M>{r`x_j`}</M>, and what doesn&rsquo;t:
          </p>
          <MathBlock>{r`w_j = \ln\frac{p_j(1 - q_j)}{q_j(1 - p_j)}, \qquad c_j = \ln\frac{1 - p_j}{1 - q_j}.`}</MathBlock>
          <p>
            Add over all features, and put the logarithm of the class shares and all the <M>{r`c_j`}</M> into <M>b</M>. The log odds are <M>{r`b + \sum w_jx_j`}</M>, and the boundary is where that&rsquo;s 0: a flat one. Note what <M>{r`e^{w_j}`}</M> is: the odds ratio of the
            feature, <M>{r`\frac{p_j/(1 - p_j)}{q_j/(1 - q_j)}`}</M>.
          </p>
          <p>
            <strong>Normal curves.</strong> The logarithm of a curve is <M>{r`-\frac{(x - \mu)^2}{2s^2} - \ln s`}</M> plus a constant. Multiply out, and the part with <M>{r`x^2`}</M> is <M>{r`-\frac{x^2}{2s^2}`}</M>. In the difference of two classes it vanishes exactly when both
            have the same <M>s</M>. Then <M>{r`w = \frac{\mu_1 - \mu_0}{s^2}`}</M> is left. If not, the boundary is a curve of the second degree.
          </p>
          <p>
            So naive Bayes and logistic regression can draw the same straight boundaries. They differ in how they pick one. Naive Bayes counts each feature alone, and logistic regression adjusts all weights together, so it can notice when two features say the same thing.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Working with odds instead of two scores. One number for the classes, one factor for each feature, and you can swap, add or drop any of them without starting again.</p>
        <Practice accent={PINK} problems={NAIVE_BAYES_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/naive-bayes/calibration", label: "Calibration: probabilities you cannot trust" }}
          next={{ href: "/learn/naive-bayes/vs-logistic-regression", label: "Naive Bayes vs logistic regression" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: drop the assumption but keep the normal curves, and you get <Link href="/learn/logistic-regression/linear-discriminants" style={link}>linear discriminants</Link>. With hundreds of factors the product becomes too small for a computer, so real programs{" "}
          <Link href="/learn/naive-bayes/log-space" style={link}>add logarithms</Link>.
        </p>
      </div>
    </article>
  );
}

const codeBayes = `from fractions import Fraction as F

rows = [("snow", "heavy", "late"), ("snow", "heavy", "late"), ("snow", "light", "late"), ("dry", "light", "late"),
        ("snow", "light", "on time"), ("dry", "heavy", "on time"), ("dry", "heavy", "on time"),
        ("dry", "light", "on time"), ("dry", "light", "on time"), ("dry", "light", "on time")]
values = [sorted({r[j] for r in rows}) for j in range(2)]

def scores(new, alpha=0):
    out = {}
    for c in ("late", "on time"):
        mine = [r for r in rows if r[2] == c]
        s = F(len(mine), len(rows))                                    # the share of the class
        for j, v in enumerate(new):
            if v is not None:                                          # a missing value: no factor
                s *= F(sum(r[j] == v for r in mine) + alpha, len(mine) + alpha * len(values[j]))
        out[c] = s
    return out

for new, alpha in ((("snow", "heavy"), 0), (("snow", "heavy"), 1), (("dry", "heavy"), 0), (("snow", None), 0)):
    s = scores(new, alpha)
    p = s["late"] / sum(s.values())
    print(f"{str(new):19} added {alpha}:  late {str(s['late']):5}  on time {str(s['on time']):6}  P(late) = {str(p):6} = {float(p):.3f}")`;

const outBayes = `('snow', 'heavy')   added 0:  late 3/20   on time 1/30    P(late) = 9/11   = 0.818
('snow', 'heavy')   added 1:  late 2/15   on time 9/160   P(late) = 64/91  = 0.703
('dry', 'heavy')    added 0:  late 1/20   on time 1/6     P(late) = 3/13   = 0.231
('snow', None)      added 0:  late 3/10   on time 1/10    P(late) = 3/4    = 0.750`;
