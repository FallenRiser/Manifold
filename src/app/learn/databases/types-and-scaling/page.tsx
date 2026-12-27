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
import { RescaleLab } from "@/components/labs/RescaleLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { SCALING_PROBLEMS } from "@/content/databases/scaling";

export const metadata = {
  title: "Data types and normalising values — Manifold",
  description:
    "What may you do with the numbers in a column? Nominal, ordinal, interval and ratio scales, SQL types, and min-max, z-score and decimal scaling, forwards and backwards. What each keeps, and what one outlier does to it. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const KINDS: [string, string, string, string][] = [
  ["nominal", "blood group, city, post code", "is it the same?", "the most frequent value"],
  ["ordinal", "shirt size, stars, school grade", "and: which comes first?", "the median"],
  ["interval", "°C, calendar year, time of day", "and: how far apart?", "the mean"],
  ["ratio", "price, length, age, a count", "and: how many times as much?", "the mean, or a geometric mean"],
];
const TYPES: [string, string][] = [
  ["INTEGER", "whole numbers, usually 4 bytes, up to about 2.1 billion. SMALLINT has 2 bytes, BIGINT 8"],
  ["DECIMAL(p, s)", "exact, with p digits in all and s of them after the point. DECIMAL(5,2) ends at 999.99"],
  ["FLOAT, REAL, DOUBLE", "a huge range, but only close: 0.1 + 0.2 isn't exactly 0.3"],
  ["CHAR(n)", "text with exactly n letters. Shorter values are filled up with spaces"],
  ["VARCHAR(n)", "text with up to n letters. Only what's needed is stored"],
  ["DATE, TIME, TIMESTAMP", "points in time. You can subtract them and compare them"],
  ["BOOLEAN", "true or false (or NULL)"],
];

export default function TypesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Beginner"]}
        title={<>Data types and normalising values</>}
        intro={<>Yesterday it was 10 °C, today it&rsquo;s 20 °C. Twice as warm? A friend in Boston reads 50 °F and 68 °F for the same two days. So the 2 was never in the weather. It was in the unit.</>}
      />

      <div className="lesson">
        <h2>What may you do with a column?</h2>
        <p>
          A column is full of numbers, but that doesn&rsquo;t mean you may calculate with them. Ask one question: <strong>which changes of the numbers would leave their meaning alone?</strong> Kilograms can become grams,
          Celsius can become Fahrenheit, and post codes could be handed out all over again. What survives every such change is real. Everything else came from the unit.
        </p>
        <p>That gives four kinds of column. Each allows everything that the ones above it allow:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["kind", "examples", "you may ask", "a typical value"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{KINDS.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={i ? cell : { ...cell, fontWeight: 650 }}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>To place a column, go down the list and stop at the first &ldquo;no&rdquo;:</p>
        <ol>
          <li><strong>Is there an order?</strong> If not, it&rsquo;s nominal, even if it&rsquo;s written with digits. A post code of 50 isn&rsquo;t less than one of 80.</li>
          <li><strong>Are equal steps equal?</strong> From 1 to 2 stars and from 4 to 5 stars is the same step in the code, but nobody promised it&rsquo;s the same step in the customers&rsquo; heads. Then it&rsquo;s ordinal.</li>
          <li><strong>Does 0 mean &ldquo;nothing&rdquo;?</strong> 0 euros does. 0 °C and the year 0 don&rsquo;t. Someone chose that point. Then it&rsquo;s interval, and otherwise ratio.</li>
        </ol>
        <p>
          A column with only two values, such as yes and no, is called <em>binary</em>. It&rsquo;s a small nominal one. And whether values are <em>discrete</em> (you can list them) or <em>continuous</em> is a
          separate question: a number of children is a discrete ratio column.
        </p>

        <h2>The type in the database is something else</h2>
        <p>
          SQL asks how a value is stored, not what it means. A post code stored as <code>INTEGER</code> is still nominal. The database will happily give you its mean.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead><tr>{["type", "holds"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{TYPES.map((row) => <tr key={row[0]}><td style={{ ...cell, whiteSpace: "nowrap" }}><code>{row[0]}</code></td><td style={cell}>{row[1]}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          Two rules cover most choices. Money goes into <code>DECIMAL</code>, because <code>FLOAT</code> rounds. And if you&rsquo;d never add two values, such as phone numbers or post codes, use text. That also keeps a zero at
          the front.
        </p>

        <h2>Normalising: the same ruler for every column</h2>
        <p>
          You look for the flat that&rsquo;s most like yours. One is 10 m² larger, another has 3 more rooms. If you add up differences, 10 counts more than 3, only because m² happen to be small. So before you compare across columns, give them a common
          scale. There are three usual ways:
        </p>
        <ul>
          <li>
            <strong>Min-max</strong> stretches the column onto a new range from <M>a</M> to <M>b</M>, mostly from 0 to 1. First ask which share <M>t</M> of the way from the smallest to the largest value you&rsquo;ve gone. Then go the same
            share of the new range:
            <MathBlock>{r`t = \frac{x - \min}{\max - \min}, \qquad x' = a + t\,(b - a).`}</MathBlock>
          </li>
          <li>
            <strong>Z-score</strong> counts standard deviations from the mean. Afterwards the mean is 0 and the standard deviation 1:
            <MathBlock>{r`x' = \frac{x - \text{mean}}{s}.`}</MathBlock>
          </li>
          <li>
            <strong>Decimal scaling</strong> only moves the point. Divide by the smallest power of ten that brings every value strictly between −1 and 1:
            <MathBlock>{r`x' = \frac x{10^j}, \qquad \text{all } |x'| < 1.`}</MathBlock>
          </li>
        </ul>
        <p>
          To go back, solve for <M>x</M>. From a z-score, for instance, <M>{r`x = \text{mean} + x' \cdot s`}</M>. (On this page <M>s</M> divides by <M>n</M>, unless a question says otherwise.)
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Five people earn between 30 and 44 thousand, and a sixth earns 400. You scale to the range from 0 to 1 with min-max. Where do the five end up?</>}
          options={["Spread over the whole range", "Between 0 and about 0.5", "All squeezed in below 0.04", "All exactly at 0"]}
          nudge="Locked in. Pull the sixth salary out to 400 in the lab."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Start with min-max, and pull the sixth salary from 45 up to 400. What happens to the five blue ones? Do the same with the z-score and with decimal scaling. Then try the last way.</>}
          insight={<>One row decides what counts as 1, and the five others get squeezed together. The z-score doesn&rsquo;t save them, because the outlier also blows up the standard deviation. Median and quartiles don&rsquo;t
            notice how far out it is: the five keep their places, and the outlier flies off the scale, where you can see it.</>}
        >
          <RescaleLab />
        </LabFrame>

        <h2>None of the three survives an outlier</h2>
        <p>
          The smallest and largest value, the mean, the standard deviation and the number of digits all depend on the most extreme row. If you expect outliers, use numbers that don&rsquo;t:
        </p>
        <MathBlock>{r`x' = \frac{x - \text{median}}{Q_3 - Q_1}.`}</MathBlock>
        <p>
          A quarter of the rows lies below <M>{r`Q_1`}</M> and a quarter above <M>{r`Q_3`}</M>, so a few wild ones can&rsquo;t move them. A half measure is a z-score with the <em>mean absolute deviation</em>, the average distance from the
          mean. It doesn&rsquo;t square, so one extreme row weighs less than in <M>s</M>, though it still weighs.
        </p>

        <h2>What stays, and what goes</h2>
        <p>
          Every one of these ways is a change <M>{r`x \to ax + b`}</M> with <M>{r`a > 0`}</M>. That&rsquo;s the same kind of step as from Celsius to Fahrenheit, so it keeps what an interval scale keeps:
        </p>
        <ul>
          <li><strong>Kept:</strong> the order, the ratio of two differences, the shape of the distribution, and the correlation with any other column.</li>
          <li><strong>Lost:</strong> the ratio of two values, if <M>{r`b \ne 0`}</M>. Among 10, 20 and 30, the last is three times the first. After min-max they&rsquo;re 0, 0.5 and 1. (Decimal scaling has no <M>b</M>, so it keeps ratios too.)</li>
        </ul>

        <Callout color={SKY} title="A z-score doesn't make anything normal">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Normalising&rdquo; sounds as if the values became normally distributed. They don&rsquo;t. A skewed column stays exactly as skewed. Only the numbers along the axis change. You may rely on &ldquo;95% lie between −2 and 2&rdquo;
            only if the column was normal before.
          </p>
        </Callout>

        <h2>Three traps in practice</h2>
        <ul>
          <li><strong>New rows.</strong> Take the smallest value, the mean and so on from the training rows, write them down, and use the same ones for every later row. A new value may then land outside 0 to 1. That&rsquo;s fine, or you cut it off at the ends.</li>
          <li><strong>A column that never changes.</strong> Then max − min and <M>s</M> are 0, and you&rsquo;d divide by 0. Drop the column. It can&rsquo;t tell any two rows apart.</li>
          <li><strong>The wrong kind.</strong> Scaling the codes of a nominal column gives neat numbers with no meaning. Turn it into <Link href="/learn/linear-regression/categorical-features" style={link}>one yes-or-no column for each value</Link> instead.</li>
        </ul>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeScale} />
        <CodeOutput>{outScale}</CodeOutput>
        <p>
          The first five barely differ under min-max, z-score and decimal scaling. The line before the last takes the smallest and largest value from the first five rows only, and applies them to the sixth, as you would
          with a row that arrives later. The last one turns a z-score back into a salary.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="3, 80"
          title="Points to grades, and back"
          technique="share of the way"
          given={<>Test points run from 40 to 90. They&rsquo;re turned into grades from 1 to 5 with min-max. Which grade belongs to 65 points? Which number of points gives the grade 4.2?</>}
          read={<>The same rule forwards, and then backwards.</>}
          plan={<>Don&rsquo;t put numbers into the long formula. Work with the share of the way, which is the same on both scales.</>}
          parts={[
            {
              title: <>The grade for 65 points</>,
              steps: [
                { do: <>How far up the old scale is 65? Divide the way from the bottom by the whole range.</>, math: r`\frac{65 - 40}{90 - 40} = \frac{25}{50} = 0.5` },
                { do: <>Go the same share of the way up the new scale. It starts at 1, and it’s <M>{r`5 - 1 = 4`}</M> long.</>, math: r`1 + 0.5 \cdot 4 = 3` },
              ],
              so: <>Grade 3</>,
            },
            {
              title: <>The points for grade 4.2</>,
              steps: [
                { do: <>Now the other way round. How far up the grades is 4.2?</>, math: r`\frac{4.2 - 1}{4} = \frac{3.2}{4} = 0.8` },
                { do: <>Go the same share of the way up the points. They start at 40, and the range is 50.</>, math: r`40 + 0.8 \cdot 50 = 80` },
              ],
              so: <>80 points</>,
            },
          ]}
          answer={<>The grade 3, and 80 points.</>}
          check={<>10 points are 0.8 grades. From 65 to 80 are 15 points, so 1.2 grades: <M>{r`3 + 1.2 = 4.2`}</M>.</>}
          trap={<>Forgetting to add the new smallest value. That gives 2 for the first question, a grade below the middle for a result in the middle.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="2, 1.25, 91"
          title="Who did better?"
          technique="compare z-scores, not points"
          given={<>Ana has 78 points in a test with the mean 70 and the standard deviation 4. Ben has 85 in another one, with the mean 75 and the standard deviation 8. What are their z-scores? How many points would Ben have needed to match
            Ana&rsquo;s?</>}
          read={<>Two columns with different units, although both say &ldquo;points&rdquo;.</>}
          plan={<>Turn both into standard deviations above the mean, then take Ana&rsquo;s back into Ben&rsquo;s test.</>}
          parts={[
            {
              title: <>The two z-scores</>,
              steps: [
                { do: <>A z-score says how many standard deviations you are above the mean. For Ana:</>, math: r`\frac{78 - 70}{4} = \frac{8}{4} = 2` },
                { do: <>For Ben:</>, math: r`\frac{85 - 75}{8} = \frac{10}{8} = 1.25`, why: <>Ben is 10 points above the mean and Ana only 8. But in Ben’s test the points are spread twice as widely, so a point is worth less.</> },
              ],
              so: <>2 and 1.25</>,
            },
            {
              title: <>What Ben would have needed</>,
              steps: [
                { do: <>To match Ana, Ben has to be 2 standard deviations above the mean of Ben’s own test.</>, math: r`75 + 2 \cdot 8 = 91` },
              ],
              so: <>91 points</>,
            },
          ]}
          answer={<>2 and 1.25. Ben would have needed 91.</>}
          check={<>91 is 6 more than 85, and 6 points are <M>{r`\tfrac68 = 0.75`}</M> standard deviations: <M>{r`1.25 + 0.75 = 2`}</M>.</>}
          trap={<>Comparing 8 points with 10 points above the mean, and calling Ben the winner.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="12, 4, 2, 2.5"
          title="The outlier that hides itself"
          technique="look at what the extreme row does to the ruler"
          given={<>A sensor reports 10, 10, 10, 10 and 20. Find the mean and the standard deviation (dividing by <M>n</M>). What&rsquo;s the z-score of 20? And what is it if you divide by the mean absolute deviation instead?</>}
          read={<>The last value is clearly odd. Do the two rulers show that?</>}
          plan={<>Mean first, then the distances from it. Square them for <M>s</M>, or only average them.</>}
          parts={[
            {
              title: <>The mean</>,
              steps: [
                { do: <>Add up the five values and divide.</>, math: r`\frac{10 + 10 + 10 + 10 + 20}{5} = \frac{60}{5} = 12` },
              ],
              so: <>12</>,
            },
            {
              title: <>The standard deviation</>,
              steps: [
                { do: <>Find the distance of each value from 12. The four 10s are 2 away, and the 20 is 8 away.</> },
                { do: <>Square the distances and add them up.</>, math: r`4 \cdot 2^2 + 8^2 = 16 + 64 = 80` },
                { do: <>Divide by 5, and take the root.</>, math: r`s^2 = \frac{80}{5} = 16, \qquad s = \sqrt{16} = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>The z-score of 20</>,
              steps: [
                { do: <>Divide its distance by <M>{r`s`}</M>.</>, math: r`\frac{20 - 12}{4} = 2` },
              ],
              so: <>2</>,
            },
            {
              title: <>With the mean absolute deviation</>,
              steps: [
                { do: <>Now average the distances without squaring them.</>, math: r`\frac{4 \cdot 2 + 8}{5} = \frac{16}{5} = 3.2` },
                { do: <>Divide by that instead.</>, math: r`\frac{20 - 12}{3.2} = 2.5`, why: <>Squaring lets the outlier stretch the ruler that measures it. Without squares it stands out a bit more.</> },
              ],
              so: <>2.5</>,
            },
          ]}
          answer={<>Mean 12, <M>{r`s = 4`}</M>, the z-score 2, and 2.5 with the mean absolute deviation.</>}
          check={<>With 1,000 in place of 20, the mean is 208 and <M>s</M> is 396, so the z-score is <M>{r`792/396 = 2`}</M> again. In five rows, a z-score can&rsquo;t get above 2.</>}
          trap={<>Trusting the rule &ldquo;more than 3 standard deviations is an outlier&rdquo; in a small column. Here it can never speak up. With quartiles, <M>{r`Q_3 - Q_1 = 0`}</M> tells you at once that everything else is equal.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="100, 9, 0.01, 0.36"
          title="The nearest neighbour changes"
          technique="scale first, then measure"
          given={<><p style={{ margin: "0 0 8px" }}>Your flat is Q. Which of the others is more like it? The areas in the whole table run from 40 to 140 m², the rooms from 1 to 6. Find the squared distance from Q to A and to B, first with the raw
            numbers, then after min-max to the range from 0 to 1.</p><RowTable cols="flat* area rooms" rows="Q 60 2 | A 70 2 | B 60 5" /></>}
          read={<>Two distances, each in two versions.</>}
          plan={<>For differences you don&rsquo;t need the smallest value, because it cancels. Dividing by the range is enough.</>}
          parts={[
            {
              title: <>With the raw numbers</>,
              steps: [
                { do: <>For each column, take the difference and square it. Then add.</>, math: r`\begin{aligned}\text{Q to A:}\quad (70 - 60)^2 + (2 - 2)^2 &= 100\\ \text{Q to B:}\quad (60 - 60)^2 + (5 - 2)^2 &= 9\end{aligned}`, why: <>B looks much nearer, although it has 5 rooms and not 2.</> },
              ],
              so: <>100 and 9</>,
            },
            {
              title: <>After min-max</>,
              steps: [
                { do: <>The areas have a range of <M>{r`140 - 40 = 100`}</M>, and the rooms one of <M>{r`6 - 1 = 5`}</M>. Divide each difference by the range of its column.</>, math: r`\begin{aligned}\text{Q to A:}\quad \frac{10}{100} &= 0.1\\ \text{Q to B:}\quad \frac{3}{5} &= 0.6\end{aligned}`, why: <>You don’t need the smallest value here. It cancels in a difference.</> },
                { do: <>Square them. The other column is 0 both times.</>, math: r`0.1^2 = 0.01, \qquad 0.6^2 = 0.36` },
              ],
              so: <>0.01 and 0.36. Now A is nearer.</>,
            },
          ]}
          answer={<>100 and 9, then 0.01 and 0.36. The nearest flat changes from B to A.</>}
          check={<>Write the areas in square feet, and the raw distance to A grows by more than a hundred times. The scaled ones don&rsquo;t change at all.</>}
          trap={<>Thinking that the raw numbers are neutral. They also give weights to the columns. It&rsquo;s only that the units chose them, and nobody else did.</>}
        />

        <Proof title="why no row is more than √(n − 1) standard deviations from the mean" color={SKY}>
          <p>
            Let <M>{r`d_1, \dots, d_n`}</M> be the distances of the <M>n</M> rows from their mean, with their signs. They add up to 0. So the first one is the negative of the sum of all the others:
          </p>
          <MathBlock>{r`d_1 = -(d_2 + d_3 + \dots + d_n).`}</MathBlock>
          <p>
            <strong>A sum squared against a sum of squares.</strong> For any <M>m</M> numbers, the square of their mean is at most the mean of their squares, because the difference of the two is their variance, and that&rsquo;s never negative. Multiply by{" "}
            <M>{r`m^2`}</M>: the square of the sum is at most <M>m</M> times the sum of the squares. Here <M>{r`m = n - 1`}</M>:
          </p>
          <MathBlock>{r`d_1^2 \le (n - 1)\,(d_2^2 + \dots + d_n^2).`}</MathBlock>
          <p>
            <strong>Bring in s.</strong> <M>{r`d_1^2 + d_2^2 + \dots + d_n^2 = n s^2`}</M>, so the bracket is <M>{r`n s^2 - d_1^2`}</M>. Put that in and collect <M>{r`d_1^2`}</M> on the left:
          </p>
          <MathBlock>{r`d_1^2 + (n - 1)\,d_1^2 \le (n - 1)\,n s^2, \qquad\text{so}\qquad d_1^2 \le (n - 1)\,s^2.`}</MathBlock>
          <p>
            Take the root: <M>{r`|d_1| \le \sqrt{n - 1}\;s`}</M>. The row was any row, so this holds for all of them. The limit is reached exactly when the variance we threw away is 0, which means that all the other rows are equal. That&rsquo;s the
            sensor in the third example.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Seeing the change <M>{r`ax + b`}</M> behind the formula. A standard deviation feels only <M>a</M>, a mean feels both, a z-score feels neither. With that you can often skip the calculation.
        </p>
        <Practice accent={SKY} problems={SCALING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/b-plus-trees", label: "B+ trees" }}
          next={{ href: "/learn/databases/bins-samples-and-codes", label: "Discretising, sampling and compressing" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: every model that measures distances needs this step first, above all <Link href="/learn/k-nearest-neighbors/why-feature-scaling-matters" style={link}>nearest neighbours</Link>. When to scale in a real
          project, and what goes wrong, is in <Link href="/learn/data-workflow/scaling-and-transforms" style={link}>the data workflow</Link>.
        </p>
      </div>
    </article>
  );
}

const codeScale = `from statistics import mean, median, pstdev, quantiles

pay = [30, 33, 35, 38, 44, 400]                       # thousand a year, and one that's far out

def min_max(xs):
    return min(xs), max(xs) - min(xs)                 # what to take away, what to divide by

def z_score(xs):
    return mean(xs), pstdev(xs)

def decimal(xs):
    j = 0
    while max(abs(x) for x in xs) / 10 ** j >= 1:
        j += 1
    return 0, 10 ** j

def robust(xs):
    xs, half = sorted(xs), len(xs) // 2
    return median(xs), median(xs[-half:]) - median(xs[:half])

for rule in (min_max, z_score, decimal, robust):
    minus, unit = rule(pay)
    print(f"{rule.__name__:8}", "  ".join(f"{(x - minus) / unit:6.3f}" for x in pay))

minus, unit = min_max(pay[:5])                        # fitted without the last row
print("a later row, min-max from the first five:", round((400 - minus) / unit, 2))

value = (38 - 30) / 370                               # forwards ...
print("back again:", round(value * 370 + 30, 6))      # ... and backwards`;

const outScale = `min_max   0.000   0.008   0.014   0.022   0.038   1.000
z_score  -0.491  -0.469  -0.454  -0.432  -0.388   2.235
decimal   0.030   0.033   0.035   0.038   0.044   0.400
robust   -0.591  -0.318  -0.136   0.136   0.682  33.045
a later row, min-max from the first five: 26.43
back again: 38.0`;
