import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { CutoffLab } from "@/components/labs/CutoffLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { METRIC_PROBLEMS } from "@/content/learning/metrics";

export const metadata = {
  title: "Metrics by hand — Manifold",
  description:
    "Every score of a classifier is a fraction of four counts. Accuracy, precision, recall, specificity and F1, what a threshold does to them, ROC points and the area as a ranking, macro and micro averages, and errors of predicted numbers. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const RATES: [string, string, string][] = [
  ["accuracy", r`\frac{TP + TN}{\text{all}}`, "How often is it right?"],
  ["precision", r`\frac{TP}{TP + FP}`, "If it says yes, how often is that true?"],
  ["recall (sensitivity, true positive rate)", r`\frac{TP}{TP + FN}`, "Of the real yes cases, how many does it find?"],
  ["specificity", r`\frac{TN}{TN + FP}`, "Of the real no cases, how many does it leave in peace?"],
  ["false positive rate", r`\frac{FP}{TN + FP}`, "1 minus the specificity"],
];

const REGRESSION: [string, string, string][] = [
  ["MAE", r`\frac1n\sum|y - \hat y|`, "the average miss. The best constant for it is the median"],
  ["MSE", r`\frac1n\sum(y - \hat y)^2`, "large misses count extra. The best constant is the mean"],
  ["RMSE", r`\sqrt{\text{MSE}}`, "back in the unit of the target. Never smaller than the MAE"],
  [r`R^2`, r`1 - \frac{\sum(y - \hat y)^2}{\sum(y - \bar y)^2}`, "how much better than the mean. 1 is perfect, 0 is no better, and it can be negative"],
];

export default function MetricsByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Evaluation & metrics", "Core idea"]}
        title={<>Metrics by hand</>}
        intro={<>A smoke detector that never makes a sound is right on 999 nights out of 1,000. Would you buy it? &ldquo;How often is it right?&rdquo; is only one of the questions you can ask, and often it&rsquo;s the wrong one.</>}
      />

      <div className="lesson">
        <h2>Four counts, and then fractions</h2>
        <p>
          A classifier says yes or no, and the truth is yes or no. So every case falls into one of four boxes. The first word says whether the classifier was right, the second what it said:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 420 }}>
            <thead><tr>{["", "it says yes", "it says no"].map((h, i) => <th key={i} style={head}>{h}</th>)}</tr></thead>
            <tbody>
              <tr><td style={{ ...cell, fontWeight: 600 }}>really yes</td><td style={cell}>true positive, <M>TP</M></td><td style={cell}>false negative, <M>FN</M>: a miss</td></tr>
              <tr><td style={{ ...cell, fontWeight: 600 }}>really no</td><td style={cell}>false positive, <M>FP</M>: a false alarm</td><td style={cell}>true negative, <M>TN</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>Every score is a fraction of these four. Don&rsquo;t learn the fractions. Learn the questions, because each question tells you what belongs below the line:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 520 }}>
            <thead><tr>{["name", "fraction", "the question"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{RATES.map(([n, f, w]) => <tr key={n}><td style={{ ...cell, fontWeight: 600 }}>{n}</td><td style={cell}><M>{f}</M></td><td style={cell}>{w}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          The silent smoke detector has the accuracy 0.999 and the recall 0. Precision and recall pull in opposite directions, so people often join them in one number, the <strong><M>{r`F_1`}</M> score</strong>:
        </p>
        <MathBlock>{r`F_1 = \frac{2 \cdot \text{precision} \cdot \text{recall}}{\text{precision} + \text{recall}} = \frac{2\,TP}{2\,TP + FP + FN}.`}</MathBlock>
        <p>
          It&rsquo;s the harmonic mean, and it stays close to the smaller of the two. You can&rsquo;t hide a recall of 0.1 behind a precision of 0.9. The true negatives don&rsquo;t appear in it.
        </p>

        <h2>Slide the threshold</h2>
        <p>
          Most classifiers don&rsquo;t say yes or no. They give a score, and you choose the threshold. Lower it, and some cases move from no to yes. All others stay. So the recall can&rsquo;t fall and the false positive rate can&rsquo;t fall: you find more, and you also bother more people.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>You lower the threshold step by step, so that more and more cases are called positive. Which of these can go up at one step and down at the next?</>}
          options={["recall", "precision", "the false positive rate", "none of them, all go one way"]}
          nudge="Locked in. Start in the lab with everything called negative, and slide to the left."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Slide the threshold all the way, and follow the dot on the curve. When does it step up, and when does it step to the right? Then tap cases until the curve goes straight up and straight across. What do the twelve look like now?</>}
          insight={<>A positive case lifts the dot, a negative one pushes it to the right. That&rsquo;s the whole curve. Precision jumps up and down on the way, because each new case changes the top and the bottom of its fraction. The number of ordered pairs doesn&rsquo;t depend on the threshold at all, only on the order of the cases.</>}
        >
          <CutoffLab />
        </LabFrame>

        <h2>The curve of all thresholds, and its area</h2>
        <p>
          The <strong>ROC curve</strong> collects one point for each threshold: the false positive rate to the right, the recall upwards. It starts at (0, 0), where nobody is called positive, and ends at (1, 1), where everybody is. Coin tosses land on the diagonal.
        </p>
        <p>
          The area under it has a meaning you can count: <strong>pick a positive and a negative case at random. The area is the chance that the positive one has the higher score.</strong> A tie counts one half. So 1 means a perfect order, 0.5 means that the scores know nothing, and 0.2 means that they know a lot with
          the wrong sign. Since only the order matters, you may square the scores or take their logarithms.
        </p>
        <p>
          Which threshold is best? That&rsquo;s a question about costs, not about the curve. If a false alarm costs <M>{r`c_{FP}`}</M> and a miss <M>{r`c_{FN}`}</M>, and the score is a real probability <M>p</M>, call it positive when <M>{r`p \ge \frac{c_{FP}}{c_{FP} + c_{FN}}`}</M>. If misses cost nine times as much, that&rsquo;s
          already at 0.1.
        </p>

        <Callout color={SKY} title="Precision doesn't belong to the test alone">
          <p style={{ marginBottom: 0 }}>
            Recall and specificity look at the sick and the healthy separately. Precision mixes them, so it depends on how many there are of each. The same test that&rsquo;s right in half of its alarms at a hospital will be wrong in nearly all of them when you test a whole city. Always ask which mix of cases a precision was
            measured on. The same goes for accuracy and <M>{r`F_1`}</M>.
          </p>
        </Callout>

        <h2>More than two classes</h2>
        <p>
          Then the table has a row for each true class and a column for each answer. For one class, everything else is &ldquo;no&rdquo;: its precision is the diagonal number divided by its <em>column</em>, its recall the same number divided by its <em>row</em>. To get one number for all:
        </p>
        <ul>
          <li><strong>Macro:</strong> work it out for each class, and take the plain average. Every class counts the same, however small.</li>
          <li><strong>Micro:</strong> add up the counts of all classes first, and then divide. Every case counts the same. If each case has exactly one class, micro precision, micro recall and accuracy are the same number, because every mistake is a miss for one class and a false alarm for another.</li>
        </ul>

        <h2>If the prediction is a number</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["name", "formula", "worth knowing"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{REGRESSION.map(([n, f, w]) => <tr key={n}><td style={{ ...cell, fontWeight: 600 }}>{n.includes("^") ? <M>{n}</M> : n}</td><td style={cell}><M>{f}</M></td><td style={cell}>{w}</td></tr>)}</tbody>
          </table>
        </div>
        <p>And look at the plain mean of the errors, with their signs. If it isn&rsquo;t near 0, the model is off to one side, and that&rsquo;s easy to repair.</p>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeMetrics} />
        <CodeOutput>{outMetrics}</CodeOutput>
        <p>
          Each line is one threshold. Watch the precision: it goes down, up and down again, while the recall only climbs. At the end, the area comes out twice, once as a sum of rectangles under the curve and once by counting pairs.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="0.85, 0.6, 0.75, 0.875, 2/3"
          title="From a table to five numbers"
          technique="the question tells you what belongs below"
          given={<>A filter checks 200 messages. It throws 50 into the spam folder, and 30 of them really are spam. It leaves 150 in the inbox, and 10 of those are spam. Find its accuracy, precision, recall, specificity and <M>{r`F_1`}</M>.</>}
          read={<>The rows are given by what the filter did, not by the truth.</>}
          plan={<>Fill in the four counts first. Then ask the questions.</>}
          steps={[
            { math: r`TP = 30, \quad FP = 20, \quad FN = 10, \quad TN = 140`, why: <>Positive means spam.</> },
            { math: r`\frac{170}{200} = 0.85, \qquad \frac{30}{50} = 0.6`, why: <>Accuracy, over all messages. Precision, over the spam folder.</> },
            { math: r`\frac{30}{40} = 0.75, \qquad \frac{140}{160} = 0.875`, why: <>Recall, over all real spam. Specificity, over all good messages.</> },
            { math: r`F_1 = \frac{60}{60 + 20 + 10} = \frac23`, why: <>From the counts, without the detour over precision and recall.</> },
          ]}
          answer={<>0.85, 0.6, 0.75, 0.875 and <M>{r`\tfrac23`}</M>.</>}
          check={<>The other way: <M>{r`\frac{2 \cdot 0.6 \cdot 0.75}{1.35} = \frac{0.9}{1.35} = \tfrac23`}</M>. And it lies between 0.6 and 0.75.</>}
          trap={<>Taking 30 of 50 for the recall. That&rsquo;s the share of the <em>folder</em> that is spam, not the share of the <em>spam</em> that&rsquo;s in the folder.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="1/2, 1/12"
          title="The same test, another place"
          technique="imagine a round number of people"
          given={<>A test finds 90% of the sick and gives 90% of the healthy an all-clear. At a clinic, 10% of the visitors are sick. What&rsquo;s the precision there? In the city, 1% of the people are sick. What&rsquo;s the precision if you test everybody?</>}
          read={<>Recall and specificity are fixed. The share of the sick changes.</>}
          plan={<>Take 1,000 people, and count them into the boxes.</>}
          steps={[
            { math: r`100 \text{ sick} \to 90 \text{ alarms}, \qquad 900 \text{ healthy} \to 90 \text{ alarms}`, why: <>The clinic. 10% of the healthy get a false alarm.</> },
            { math: r`\frac{90}{90 + 90} = \frac12`, why: <>Every second alarm is right.</> },
            { math: r`10 \text{ sick} \to 9 \text{ alarms}, \qquad 990 \text{ healthy} \to 99 \text{ alarms}`, why: <>The city.</> },
            { math: r`\frac9{9 + 99} = \frac1{12}`, why: <>Eleven of twelve alarms are false.</> },
          ]}
          answer={<><M>{r`\tfrac12`}</M> and <M>{r`\tfrac1{12}`}</M>.</>}
          check={<>In odds: each alarm multiplies the odds by <M>{r`\tfrac{0.9}{0.1} = 9`}</M>. From 1 to 9 it gets to 1 to 1, and from 1 to 99 to 1 to 11.</>}
          trap={<>Answering 0.9. That&rsquo;s the share of alarms among the sick, and you were asked for the share of the sick among the alarms.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="3/4, 1/4, 13/16"
          title="A curve from a ranked list"
          technique="count the pairs in the right order"
          given={<>Eight cases, from the highest score to the lowest: + + − + − + − −. You call the first four positive. Which recall and which false positive rate do you get? And what&rsquo;s the area under the ROC curve?</>}
          read={<>Four positive and four negative cases, in order. No ties.</>}
          plan={<>The point is a count. For the area, go through the positive cases, and count the negative ones behind each.</>}
          steps={[
            { math: r`\text{recall} = \frac34, \qquad \text{false positive rate} = \frac14`, why: <>Among the first four there are three plus and one minus.</> },
            { math: r`4 + 4 + 3 + 2 = 13`, why: <>The first two have all four negative cases behind them, the next one three, the last one two.</> },
            { math: r`\frac{13}{4 \cdot 4} = \frac{13}{16}`, why: <>Out of 16 pairs.</> },
          ]}
          answer={<>The point <M>{r`(\tfrac14, \tfrac34)`}</M> and the area <M>{r`\tfrac{13}{16} \approx 0.81`}</M>.</>}
          check={<>Count the wrong pairs: the third case stands above two positive ones, the fifth above one. That&rsquo;s 3, and <M>{r`16 - 3 = 13`}</M>.</>}
          trap={<>Taking the area under the single corner at <M>{r`(\tfrac14, \tfrac34)`}</M>. That gives only 0.75, because it forgets how the cases are ordered inside the two halves.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="0.7, 0.725, 2/3"
          title="Three classes at once"
          technique="recall along the row, precision down the column"
          given={<>
            <p style={{ margin: "0 0 6px" }}>Each row is a true class, each column an answer. What are the macro-averaged recall, the accuracy, and the precision of class A?</p>
            <MathBlock>{r`\begin{array}{c|ccc} & A & B & C \\ \hline A & 8 & 1 & 1 \\ B & 2 & 16 & 2 \\ C & 2 & 3 & 5 \end{array}`}</MathBlock>
          </>}
          read={<>40 cases: 10, 20 and 10 of the three classes.</>}
          plan={<>The diagonal holds what&rsquo;s right. Divide by the row sum for recall, by the column sum for precision.</>}
          steps={[
            { math: r`\frac8{10}, \quad \frac{16}{20}, \quad \frac5{10} \;\Rightarrow\; \frac{0.8 + 0.8 + 0.5}3 = 0.7`, why: <>Each class gets one vote.</> },
            { math: r`\frac{8 + 16 + 5}{40} = 0.725`, why: <>Each case gets one vote. That&rsquo;s also the micro average.</> },
            { math: r`\frac8{8 + 2 + 2} = \frac23`, why: <>Twelve cases were called A.</> },
          ]}
          answer={<>0.7, 0.725 and <M>{r`\tfrac23`}</M>.</>}
          check={<>There are 11 mistakes. Each one stands in the wrong place of a row and of a column, so it&rsquo;s a miss and a false alarm. Micro precision is <M>{r`\tfrac{29}{29 + 11}`}</M>, the same 0.725.</>}
          trap={<>Reading a table without looking which side is the truth. Some books put it in the columns.</>}
        />

        <Proof title="why the area counts ordered pairs" color={SKY}>
          <p>
            Let there be <M>P</M> positive and <M>N</M> negative cases, first without ties. Lower the threshold past one case after the other, from the highest score down. A positive case raises the recall by <M>{r`\tfrac1P`}</M>, so the curve goes up one step. A negative one raises the false positive rate by{" "}
            <M>{r`\tfrac1N`}</M>, so it goes one step to the right.
          </p>
          <p>
            Divide the whole square into <M>{r`P \times N`}</M> little boxes, one for each pair: the row belongs to a positive case, the column to a negative one. Each box has the area <M>{r`\tfrac1{PN}`}</M>.
          </p>
          <p>
            When does the box of the positive case <M>a</M> and the negative case <M>b</M> lie under the curve? The curve crosses the column of <M>b</M> at the moment when <M>b</M> is passed. Its height is then the number of positive cases that have already been passed. So the box lies below exactly if <M>a</M> was passed before{" "}
            <M>b</M>, and that means that <M>a</M> has the higher score.
          </p>
          <MathBlock>{r`\text{area} = \frac{\text{number of pairs with the positive case higher}}{P \cdot N}.`}</MathBlock>
          <p>
            <strong>Ties.</strong> If several cases share a score, the threshold passes all of them at once, and the curve moves in a slanted line over their boxes. It cuts that rectangle in half. So each tied pair counts <M>{r`\tfrac12`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Turning rates back into counts, and areas into pairs. Four numbers, or an order of cases, are all there is. Once you see them, you know which scores are possible at all.</p>
        <Practice accent={SKY} problems={METRIC_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/evaluation/r-squared", label: "R² & adjusted R²" }}
          next={{ href: "/learn/evaluation/cross-validation", label: "One split isn't enough: cross-validation" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a threshold on a probability only makes sense if the <Link href="/learn/evaluation/calibration" style={link}>probabilities are honest</Link>. And with a few hundred test cases, every one of these numbers has a{" "}
          <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>margin of error</Link>.
        </p>
      </div>
    </article>
  );
}

const codeMetrics = `scores = [0.95, 0.90, 0.80, 0.70, 0.65, 0.50, 0.40, 0.30, 0.20, 0.10]
truth =  [1,    0,    1,    1,    0,    1,    0,    0,    1,    0]
P, N = truth.count(1), truth.count(0)

def counts(threshold):
    said = [s >= threshold for s in scores]
    tp = sum(a and t for a, t in zip(said, truth))
    return tp, sum(said) - tp

points = [(0, 0)]
print("called  precision  recall    F1   false positive rate")
for threshold in scores:
    tp, fp = counts(threshold)
    points.append((fp / N, tp / P))
    print(f"{tp + fp:6}  {tp / (tp + fp):9.2f}  {tp / P:6.2f}  {2 * tp / (tp + fp + P):4.2f}  {fp / N:20.2f}")

area = sum((x2 - x1) * (y1 + y2) / 2 for (x1, y1), (x2, y2) in zip(points, points[1:]))
pairs = [(s, u) for s, t in zip(scores, truth) if t for u, v in zip(scores, truth) if not v]
print("area", round(area, 4), " pairs", sum(s > u for s, u in pairs), "of", len(pairs), "=", sum(s > u for s, u in pairs) / len(pairs))`;

const outMetrics = `called  precision  recall    F1   false positive rate
     1       1.00    0.20  0.33                  0.00
     2       0.50    0.20  0.29                  0.20
     3       0.67    0.40  0.50                  0.20
     4       0.75    0.60  0.67                  0.20
     5       0.60    0.60  0.60                  0.40
     6       0.67    0.80  0.73                  0.40
     7       0.57    0.80  0.67                  0.60
     8       0.50    0.80  0.62                  0.80
     9       0.56    1.00  0.71                  0.80
    10       0.50    1.00  0.67                  1.00
area 0.68  pairs 17 of 25 = 0.68`;
