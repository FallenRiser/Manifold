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
import { LineBalanceLab } from "@/components/labs/LineBalanceLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { LINE_PROBLEMS } from "@/content/learning/line";

export const metadata = {
  title: "A line by hand — Manifold",
  description:
    "Fit a least squares line with a pencil: two means, two sums, one division. Why the residuals balance, the line through the origin, R squared, what a change of units or a new point does, and how to tell regression from classification. A lab, four worked examples and a graded problem set.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function LineByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>A line by hand</>}
        intro={<>Four days, four temperatures, four numbers of ice creams sold. You need the best line through them, and all you have is a pencil. It takes two averages and one small table.</>}
      />

      <div className="lesson">
        <h2>Two averages, two sums, one division</h2>
        <RowTable cols="temperature sold" rows="20 30 | 24 50 | 28 50 | 32 90" accent={BLUE} />
        <p>
          We look for the line <M>{r`\hat y = b + wx`}</M>. The hat marks a prediction. For each day, the <strong>residual</strong> is what happened minus what the line says, <M>{r`y - \hat y`}</M>. <em>Best</em> means that{" "}
          <Link href="/learn/linear-regression/why-squared-error" style={link}>the squared residuals</Link> add up to as little as possible. This is how you find it:
        </p>
        <ol>
          <li>The averages: <M>{r`\bar x = 26`}</M> and <M>{r`\bar y = 55`}</M>.</li>
          <li>How far is each value from its average? For <M>x</M>: −6, −2, 2, 6. For <M>y</M>: −25, −5, −5, 35.</li>
          <li>Multiply them in pairs and add up: <M>{r`S_{xy} = 150 + 10 - 10 + 210 = 360`}</M>. Square those of <M>x</M> and add up: <M>{r`S_{xx} = 36 + 4 + 4 + 36 = 80`}</M>.</li>
          <li>Divide, and then make the line pass through the averages:</li>
        </ol>
        <MathBlock>{r`w = \frac{S_{xy}}{S_{xx}} = \frac{360}{80} = 4.5, \qquad b = \bar y - w\bar x = 55 - 4.5 \cdot 26 = -62.`}</MathBlock>
        <p>
          So each degree brings 4.5 ice creams more. The slope asks: <strong>when <M>x</M> moves away from its average, how much does <M>y</M> move with it?</strong>
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>For the best line, add up the four residuals, with their signs. What do you get?</>}
          options={["Always exactly 0", "Something small, but rarely 0", "The mean of y", "It depends on the slope"]}
          nudge="Locked in. The lab shows that sum while you move the line."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Set the height in the middle until the residuals add up to 0. Then change only the slope. What happens to that first sum? Now bring the second sum to 0 as well, and look at the squares.</>}
          insight={<>The first sum is about the height, and the slope doesn&rsquo;t touch it, because the line turns around the average of <strong>x</strong>. The second is about the tilt. When both are 0, no push up, down or sideways is left, and the squares are as small
            as they can get: 280.</>}
        >
          <LineBalanceLab />
        </LabFrame>

        <h2>Why the balance gives the best line</h2>
        <p>Take the sum of the squared residuals, and ask how it changes when you nudge <M>b</M> or <M>w</M>. At the lowest point, neither nudge may help, so both derivatives are 0:</p>
        <MathBlock>{r`\sum(y - b - wx) = 0, \qquad \sum(y - b - wx)\,x = 0.`}</MathBlock>
        <ul>
          <li><strong>The first says: the residuals add up to 0.</strong> Divide by <M>n</M>, and it reads <M>{r`\bar y = b + w\bar x`}</M>. So the line goes through the point of averages.</li>
          <li><strong>The second says: weighted with <M>x</M>, they also add up to 0.</strong> If large <M>x</M> had mostly positive residuals, a steeper line would be better.</li>
        </ul>
        <p>
          Put <M>{r`b = \bar y - w\bar x`}</M> into the second one, solve for <M>w</M>, and out comes <M>{r`S_{xy}/S_{xx}`}</M>. If you only have sums, use the same thing written differently:
        </p>
        <MathBlock>{r`S_{xy} = \sum xy - n\bar x\bar y, \qquad S_{xx} = \sum x^2 - n\bar x^2.`}</MathBlock>
        <p>
          Divide both by <M>n</M>, and the slope is <M>{r`\operatorname{cov}(x, y)/\operatorname{var}(x)`}</M>, or with the <Link href="/learn/math-foundations/independence" style={link}>correlation</Link>:{" "}
          <M>{r`w = r\,s_y/s_x`}</M>. If <M>x</M> is one standard deviation above average, the prediction is only <M>r</M> standard deviations above.
        </p>

        <h2>A line through the origin has one condition less</h2>
        <p>Sometimes 0 has to give 0, such as hours worked and pay. Then the model is <M>{r`\hat y = wx`}</M>. There&rsquo;s no <M>b</M> to nudge, so only the second condition remains:</p>
        <MathBlock>{r`\sum(y - wx)\,x = 0 \qquad\Rightarrow\qquad w = \frac{\sum xy}{\sum x^2}.`}</MathBlock>
        <p>
          No averages are taken away here. And nobody promises any more that the residuals add up to 0, or that the line goes through the point of averages. At the other end, the model <M>{r`\hat y = b`}</M> has only the first condition, and its answer is the mean.
        </p>

        <h2>How good is it? Compare with the mean</h2>
        <p>
          Without any <M>x</M>, you&rsquo;d predict <M>{r`\bar y`}</M> every day. That gives the squared distances <M>{r`S_{yy} = 625 + 25 + 25 + 1225 = 1900`}</M>. The line leaves 280. The share that&rsquo;s gone is
        </p>
        <MathBlock>{r`R^2 = 1 - \frac{280}{1900} \approx 0.85.`}</MathBlock>
        <p>
          The squares split without a rest: <M>{r`S_{yy} = w^2S_{xx} + \text{squared residuals}`}</M>, here <M>{r`1900 = 1620 + 280`}</M>. From that and the slope formula you get <M>{r`R^2 = r^2`}</M> for one feature. On the points you fitted, it lies between 0 and 1. On new
          points it can be negative: then you&rsquo;d have done better with their mean.
        </p>

        <Callout color={BLUE} title="The best line for y isn't the best line for x">
          <p style={{ marginBottom: 0 }}>
            Residuals are measured upwards, in the direction of <M>y</M>. If you want to predict <M>x</M> from <M>y</M>, fit again with the roles swapped. Its slope is <M>{r`S_{xy}/S_{yy}`}</M>, not <M>{r`1/w`}</M>. The two slopes multiply to <M>{r`r^2`}</M>, so they fit together
            only if all points lie on one line.
          </p>
        </Callout>

        <h2>What a change of the data does</h2>
        <ul>
          <li><strong>Other units.</strong> If <M>x</M> becomes 100 times as large, <M>w</M> becomes 100 times smaller. Predictions, residuals and <M>{r`R^2`}</M> stay. If every <M>y</M> grows by 5, only <M>b</M> changes, by 5.</li>
          <li><strong>One <M>y</M> changes.</strong> The slope is a weighted sum of the <M>y</M> values, <M>{r`w = \sum\frac{x - \bar x}{S_{xx}}\,y`}</M>. A point far out on the <M>x</M> axis has a large weight. One at <M>{r`\bar x`}</M> has none.</li>
          <li><strong>A new point on the line</strong> changes nothing. A new point at <M>{r`\bar x`}</M> lifts the line and doesn&rsquo;t tilt it.</li>
        </ul>
        <p>
          And if you can&rsquo;t solve it at once, you walk there: one step of <Link href="/learn/linear-regression/the-update-rule" style={link}>gradient descent</Link> on the mean squared error adds{" "}
          <M>{r`\eta\,\tfrac2n\sum(y - \hat y)\,x`}</M> to <M>w</M> and <M>{r`\eta\,\tfrac2n\sum(y - \hat y)`}</M> to <M>b</M>, where <M>{r`\eta`}</M> is the learning rate. It&rsquo;s the same two sums again. When both are 0, the walk is over.
        </p>

        <h2>Is it a line you want at all?</h2>
        <p>
          <strong>Regression</strong> predicts a number, where close is better than far: a price, a time, a temperature. <strong>Classification</strong> predicts one of a few labels: spam or not, which of five languages. The
          target decides, never the inputs. Two cases to watch: labels that are written as numbers (language 1 to 5) are still labels. And <em>logistic regression</em>, in spite of its name, is used for classification. It predicts the
          probability of a label.
        </p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeLine} />
        <CodeOutput>{outLine}</CodeOutput>
        <p>The recipe and NumPy agree. The two sums are 0 for the first line, and only one of them is 0 for the line through the origin.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={BLUE}
          verify="0.9, 1.3, 0.81"
          title="Five points, all three numbers"
          technique="distances from the means, then two sums"
          given={<><p style={{ margin: "0 0 8px" }}>Find the slope, the intercept and <M>{r`R^2`}</M> of the least squares line.</p><RowTable cols="x y" rows="1 2 | 2 3 | 3 5 | 4 4 | 5 6" accent={BLUE} /></>}
          read={<>The full routine, once.</>}
          plan={<>Means first. Then write the distances in two rows, one below the other, so that you can multiply in pairs.</>}
          parts={[
            {
              title: <>The slope</>,
              steps: [
                { do: <>Find the two means.</>, math: r`\bar x = \frac{1 + 2 + 3 + 4 + 5}{5} = 3, \qquad \bar y = \frac{2 + 3 + 5 + 4 + 6}{5} = 4` },
                { do: <>For every point, write down how far it is from the means. Then multiply the two, and square each.</>, math: r`\begin{array}{c|ccccc|c} & & & & & & \text{sum} \\ \hline x - \bar x & -2 & -1 & 0 & 1 & 2 & 0 \\ y - \bar y & -2 & -1 & 1 & 0 & 2 & 0 \\ \hline \text{product} & 4 & 1 & 0 & 0 & 4 & 9 \\ (x - \bar x)^2 & 4 & 1 & 0 & 1 & 4 & 10 \\ (y - \bar y)^2 & 4 & 1 & 1 & 0 & 4 & 10 \end{array}`, why: <>The first two rows must add up to 0. That’s a free check.</> },
                { do: <>The slope is the sum of the products, divided by the sum of the squares of <M>{r`x`}</M>.</>, math: r`w = \frac{S_{xy}}{S_{xx}} = \frac{9}{10} = 0.9` },
              ],
              so: <>0.9</>,
            },
            {
              title: <>The intercept</>,
              steps: [
                { do: <>The line goes through the point of the means, (3, 4).</>, math: r`4 = b + 0.9 \cdot 3 \;\Rightarrow\; b = 4 - 2.7 = 1.3` },
              ],
              so: <>1.3</>,
            },
            {
              title: <><M>{r`R^2`}</M></>,
              steps: [
                { do: <>For a line, it’s the square of the correlation.</>, math: r`R^2 = \frac{S_{xy}^2}{S_{xx} \cdot S_{yy}} = \frac{81}{10 \cdot 10} = 0.81` },
              ],
              so: <>0.81</>,
            },
          ]}
          answer={<><M>{r`\hat y = 1.3 + 0.9x`}</M>, with <M>{r`R^2 = 0.81`}</M>.</>}
          check={<>The predictions are 2.2, 3.1, 4, 4.9, 5.8, the squared residuals 0.04, 0.01, 1, 0.81, 0.04. That&rsquo;s 1.9, and <M>{r`1 - 1.9/10 = 0.81`}</M>.</>}
          trap={<>Using <M>{r`\sum xy/\sum x^2`}</M>. That&rsquo;s the slope for a line through the origin.</>}
        />

        <Worked
          n={2}
          accent={BLUE}
          verify="3, 20, 56, 0.5625"
          title="No points, only a summary"
          technique="slope = correlation times the ratio of the spreads"
          given={<>Of 200 students, you know the mean and the standard deviation of the hours studied, 10 and 2, and of the points in a test, 50 and 8. The correlation is 0.75. Find the slope and the intercept of the line that predicts points from hours.
            What does it predict for 12 hours? What&rsquo;s <M>{r`R^2`}</M>?</>}
          read={<>Five numbers are enough. The 200 points aren&rsquo;t needed.</>}
          plan={<>Use <M>{r`w = r\,s_y/s_x`}</M>, then the point of averages.</>}
          parts={[
            {
              title: <>The slope</>,
              steps: [
                { do: <>You have no points, but the slope can be written with the correlation and the two standard deviations. Points are predicted, so theirs goes on top.</>, math: r`w = r \cdot \frac{s_y}{s_x} = 0.75 \cdot \frac82 = 3` },
              ],
              so: <>3 points for each hour</>,
            },
            {
              title: <>The intercept</>,
              steps: [
                { do: <>The line goes through the means: 10 hours and 50 points.</>, math: r`50 = b + 3 \cdot 10 \;\Rightarrow\; b = 20` },
              ],
              so: <>20</>,
            },
            {
              title: <>The prediction for 12 hours</>,
              steps: [
                { do: <>Put 12 into the line.</>, math: r`20 + 3 \cdot 12 = 56` },
              ],
              so: <>56 points</>,
            },
            {
              title: <><M>{r`R^2`}</M></>,
              steps: [
                { do: <>It’s the square of the correlation.</>, math: r`0.75^2 = 0.5625` },
              ],
              so: <>0.5625</>,
            },
          ]}
          answer={<>Slope 3, intercept 20, 56 points, <M>{r`R^2 = 0.5625`}</M>.</>}
          check={<>If the correlation were 1, the prediction would be 58, a full standard deviation above. It&rsquo;s less, because other things matter too.</>}
          trap={<>Turning the fraction round. <M>{r`0.75 \cdot \tfrac28`}</M> is the slope for predicting hours from points.</>}
        />

        <Worked
          n={3}
          accent={BLUE}
          verify="1, 2, 5/3, 4/3"
          title="With and without an intercept"
          technique="leave out b, and you lose a condition"
          given={<>The points are (1, 3), (2, 4), (3, 5) and (4, 6). Fit <M>{r`\hat y = b + wx`}</M>, and give <M>w</M> and <M>b</M>. Then fit <M>{r`\hat y = wx`}</M>. What&rsquo;s its slope, and what do its residuals add up to?</>}
          read={<>The same points, two models.</>}
          plan={<>Look before you calculate: each step to the right goes up by 1. So all four lie on a line.</>}
          parts={[
            {
              title: <>With an intercept</>,
              steps: [
                { do: <>Look at the points first. Each step of 1 to the right goes up by 1. So all four lie on one line.</>, math: r`w = \frac{4 - 3}{2 - 1} = 1` },
                { do: <>Put in the first point to find <M>{r`b`}</M>.</>, math: r`3 = b + 1 \cdot 1 \;\Rightarrow\; b = 2`, why: <>All residuals are 0, and no line can do better.</> },
              ],
              so: <><M>{r`w = 1`}</M> and <M>{r`b = 2`}</M></>,
            },
            {
              title: <>Through the origin</>,
              steps: [
                { do: <>Without an intercept, no means are taken away. The slope is the sum of <M>{r`xy`}</M>, divided by the sum of <M>{r`x^2`}</M>.</>, math: r`\begin{aligned}\sum xy &= 1 \cdot 3 + 2 \cdot 4 + 3 \cdot 5 + 4 \cdot 6 = 50\\ \sum x^2 &= 1 + 4 + 9 + 16 = 30\end{aligned}` },
                { do: <>Now divide.</>, math: r`w = \frac{50}{30} = \frac53` },
              ],
              so: <><M>{r`\tfrac53`}</M></>,
            },
            {
              title: <>Its residuals</>,
              steps: [
                { do: <>A residual is the true value minus the prediction <M>{r`\tfrac53x`}</M>.</>, math: r`\begin{aligned}3 - \tfrac53 &= \tfrac43\\ 4 - \tfrac{10}{3} &= \tfrac23\\ 5 - \tfrac{15}{3} &= 0\\ 6 - \tfrac{20}{3} &= -\tfrac23\end{aligned}` },
                { do: <>Add them up.</>, math: r`\tfrac43 + \tfrac23 + 0 - \tfrac23 = \tfrac43`, why: <>Without an intercept, the residuals don’t have to balance.</> },
              ],
              so: <><M>{r`\tfrac43`}</M></>,
            },
          ]}
          answer={<><M>{r`w = 1`}</M> and <M>{r`b = 2`}</M>. Through the origin, <M>{r`w = \tfrac53`}</M>, and the residuals add up to <M>{r`\tfrac43`}</M>.</>}
          check={<>Times <M>x</M>: <M>{r`\tfrac43 + \tfrac43 + 0 - \tfrac83 = 0`}</M>. That condition still holds.</>}
          trap={<>Taking the slope 1 of the first model and leaving out the 2. If you drop the intercept, you have to fit again.</>}
        />

        <Worked
          n={4}
          accent={BLUE}
          verify="4, 0.5"
          title="A lost value"
          technique="S_xy without the mean of y"
          given={<>The points are (1, 2), (2, <M>a</M>), (3, 5) and (4, 7). The least squares line has the slope 1.6. Find <M>a</M>, and the intercept.</>}
          read={<>The recipe backwards, with an unknown among the data.</>}
          plan={<><M>{r`\bar y`}</M> contains <M>a</M> too, and that looks messy. But <M>{r`S_{xy} = \sum(x - \bar x)\,y`}</M> does the same without <M>{r`\bar y`}</M>, because the distances of <M>x</M> add up to 0.</>}
          parts={[
            {
              title: <>The lost value</>,
              steps: [
                { do: <>Start with <M>{r`x`}</M>, where everything is known.</>, math: r`\bar x = \frac{1 + 2 + 3 + 4}{4} = 2.5` },
                { do: <>Write down the distances from it, and add their squares.</>, math: r`-1.5, \; -0.5, \; 0.5, \; 1.5, \qquad S_{xx} = 2.25 + 0.25 + 0.25 + 2.25 = 5` },
                { do: <>For <M>{r`S_{xy}`}</M>, multiply each distance by <M>{r`y`}</M> itself. You don’t need the mean of <M>{r`y`}</M>, because the distances of <M>{r`x`}</M> add up to 0.</>, math: r`S_{xy} = -1.5 \cdot 2 - 0.5 \cdot a + 0.5 \cdot 5 + 1.5 \cdot 7` },
                { do: <>Add up the plain numbers.</>, math: r`S_{xy} = -3 + 2.5 + 10.5 - 0.5a = 10 - 0.5a` },
                { do: <>The slope is <M>{r`S_{xy} : S_{xx}`}</M>, and it’s 1.6.</>, math: r`\frac{10 - 0.5a}{5} = 1.6` },
                { do: <>Multiply by 5, and solve for <M>{r`a`}</M>.</>, math: r`10 - 0.5a = 8 \;\Rightarrow\; 0.5a = 2 \;\Rightarrow\; a = 4` },
              ],
              so: <><M>{r`a = 4`}</M></>,
            },
            {
              title: <>The intercept</>,
              steps: [
                { do: <>Now the mean of <M>{r`y`}</M> is known.</>, math: r`\bar y = \frac{2 + 4 + 5 + 7}{4} = 4.5` },
                { do: <>The line goes through the means.</>, math: r`b = 4.5 - 1.6 \cdot 2.5 = 0.5` },
              ],
              so: <>0.5</>,
            },
          ]}
          answer={<><M>{r`a = 4`}</M> and <M>{r`b = 0.5`}</M>.</>}
          check={<>The residuals are −0.1, 0.3, −0.3 and 0.1. They add up to 0.</>}
          trap={<>Putting the missing point on the line, <M>{r`a = 0.5 + 1.6 \cdot 2 = 3.7`}</M>. The line is the best one for all four points, and it needn&rsquo;t pass through any of them.</>}
        />

        <Proof title="that this line beats every other one" color={BLUE}>
          <p>
            Derivatives that are 0 could also mean a highest point or a saddle. So let&rsquo;s compare directly. Let <M>{r`e_i`}</M> be the residuals of our line, with <M>{r`\sum e_i = 0`}</M> and <M>{r`\sum e_ix_i = 0`}</M>. Take any other
            line. At the place <M>{r`x_i`}</M> it lies higher than ours by some gap <M>{r`g_i = p + qx_i`}</M>, because the difference of two lines is a line. Its residuals are <M>{r`e_i - g_i`}</M>, so
          </p>
          <MathBlock>{r`\sum(e_i - g_i)^2 = \sum e_i^2 - 2\sum e_ig_i + \sum g_i^2.`}</MathBlock>
          <p>The middle part vanishes, and that&rsquo;s where the two conditions do their work:</p>
          <MathBlock>{r`\sum e_ig_i = p\sum e_i + q\sum e_ix_i = 0.`}</MathBlock>
          <p>
            What&rsquo;s left is <M>{r`\sum e_i^2 + \sum g_i^2`}</M>. So every other line is worse, and by exactly the squared gaps between the two lines. They&rsquo;re all 0 only if the lines agree at every <M>{r`x_i`}</M>, and with at least two different <M>x</M> values
            that means it&rsquo;s the same line. So the best line exists, and there&rsquo;s only one.
          </p>
          <p>
            <strong>The split of the squares</strong> is a special case. Take the flat line <M>{r`\bar y`}</M> as the other line. Its squares are <M>{r`S_{yy}`}</M>, and the gap is <M>{r`-w(x_i - \bar x)`}</M>. So <M>{r`S_{yy} = \sum e_i^2 + w^2S_{xx}`}</M>. Divide by{" "}
            <M>{r`S_{yy}`}</M> and put in <M>{r`w = S_{xy}/S_{xx}`}</M>:
          </p>
          <MathBlock>{r`R^2 = \frac{w^2S_{xx}}{S_{yy}} = \frac{S_{xy}^2}{S_{xx}S_{yy}} = r^2.`}</MathBlock>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Using what you know about the line before you look for it: it goes through the averages, it depends on each <M>y</M> in a fixed way, and a wrong line costs exactly the squared gaps. Often you don&rsquo;t need the points at all.</p>
        <Practice accent={BLUE} problems={LINE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/when-do-we-stop", label: "When do we stop?" }}
          next={{ href: "/learn/linear-regression/the-normal-equation", label: "The normal equation" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: with more features, the two conditions become one for each column, and <Link href="/learn/linear-regression/the-normal-equation" style={link}>the normal equation</Link> writes all of them in one line. Points with a large weight in
          the slope have a name of their own, <Link href="/learn/linear-regression/outliers-leverage-influence" style={link}>leverage</Link>.
        </p>
      </div>
    </article>
  );
}

const codeLine = `x = np.array([20, 24, 28, 32])
y = np.array([30, 50, 50, 90])

dx, dy = x - x.mean(), y - y.mean()
w = (dx * dy).sum() / (dx ** 2).sum()
b = y.mean() - w * x.mean()
e = y - (b + w * x)
print(f"by hand: w = {w}, b = {b}      numpy: {np.polyfit(x, y, 1).round(6)}")
print("residuals", e, " sum", e.sum(), "  times x", (e * x).sum())
print("R2", round(1 - (e ** 2).sum() / (dy ** 2).sum(), 4), "  r squared", round(np.corrcoef(x, y)[0, 1] ** 2, 4))

w0 = (x * y).sum() / (x ** 2).sum()                     # no intercept
e0 = y - w0 * x
print(f"\\nthrough the origin: w = {w0:.4f}, residuals add up to {e0.sum():.3f}, times x {abs((e0 * x).sum()):.3f}")
print(f"squares: {(e ** 2).sum():.0f} with an intercept, {(e0 ** 2).sum():.0f} without")

v = (dx * dy).sum() / (dy ** 2).sum()                   # the other way round: x from y
print(f"\\nx from y: slope {v:.4f}, and 1/w would be {1 / w:.4f}.  w * v = {w * v:.4f}")`;

const outLine = `by hand: w = 4.5, b = -62.0      numpy: [  4.5 -62. ]
residuals [  2.   4. -14.   8.]  sum 0.0   times x 0.0
R2 0.8526   r squared 0.8526

through the origin: w = 2.1839, residuals add up to -7.126, times x 0.000
squares: 280 with an intercept, 722 without

x from y: slope 0.1895, and 1/w would be 0.2222.  w * v = 0.8526`;
