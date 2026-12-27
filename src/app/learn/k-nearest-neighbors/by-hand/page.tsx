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
import { NeighbourShapesLab } from "@/components/labs/NeighbourShapesLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { NEIGHBOUR_PROBLEMS } from "@/content/learning/neighbours";

export const metadata = {
  title: "k-nearest neighbours by hand — Manifold",
  description:
    "Three distances, plain and weighted votes, and what k does to them. Find the border of one neighbour, see how a change of units changes the answer, use neighbours for regression, choose k by leaving one out, and count the cost. A lab, four worked examples and a graded problem set.",
};

const PINK = "var(--c-classification)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function NeighboursByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Core idea"]}
        title={<>k-nearest neighbours by hand</>}
        intro={<>What&rsquo;s this flat worth? You don&rsquo;t need a formula. Look at what the most similar ones sold for. But similar in what: size, floor, distance to the station? That question is the whole method.</>}
      />

      <div className="lesson">
        <h2>Measure, sort, let the closest vote</h2>
        <p>For a new row, the <em>query</em>, do three things:</p>
        <ol>
          <li>Work out its distance to <strong>every</strong> training row.</li>
          <li>Take the <M>k</M> nearest.</li>
          <li>For a label, let them vote. For a number, take their average.</li>
        </ol>
        <p>
          That&rsquo;s all. There&rsquo;s no training, because nothing is worked out in advance. The rows <em>are</em> the model. So everything depends on two choices: how you measure distance, and how many may vote.
        </p>

        <h2>Three rulers</h2>
        <p>Take the differences in each feature, without their signs. If a query and a row differ by 3 and 4, then</p>
        <ul>
          <li>the <strong>Manhattan distance</strong> adds them: <M>{r`3 + 4 = 7`}</M>, like walking along streets,</li>
          <li>the <strong>Euclidean distance</strong> is the straight line: <M>{r`\sqrt{3^2 + 4^2} = 5`}</M>,</li>
          <li>and the <strong>largest difference</strong>, also called Chebyshev distance, is <M>{r`\max(3, 4) = 4`}</M>.</li>
        </ul>
        <p>
          They always come in this order, from large to small. For Euclid you can compare the squares and skip the root, since the order is the same. Labels such as town and village have no difference to subtract. Count 0 if they&rsquo;re equal and 1
          if they aren&rsquo;t (that&rsquo;s the <em>Hamming distance</em>).
        </p>

        <PredictPrompt
          accent={PINK}
          prompt={<>All points at the Euclidean distance 2 from you form a circle. What do all points at the Manhattan distance 2 form?</>}
          options={["Also a circle, but a smaller one", "A square standing on a corner", "A square with level sides", "A cross"]}
          nudge="Locked in. Choose “Manhattan” in the lab, and look at the dashed line."
        />

        <LabFrame
          accent={PINK}
          tryThis={<>Drag the <strong>?</strong> around, and switch between the three rulers. Can you find a place where they don&rsquo;t agree on the colour? Then raise <strong>k</strong> to 11. Does it still matter where you are?</>}
          insight={<>Manhattan draws a diamond, Euclid a circle and the largest difference a square. A point on the diagonal can be inside one and outside the other, so near a border the ruler decides. With 11 of the 12 points voting, almost
            everyone votes everywhere, and the place hardly matters.</>}
        >
          <NeighbourShapesLab />
        </LabFrame>

        <h2>How many should vote?</h2>
        <ul>
          <li><strong>Few,</strong> say <M>{r`k = 1`}</M>: the border follows every single point, also the odd ones. Other training rows would give quite another border. That&rsquo;s high variance.</li>
          <li><strong>Many:</strong> the border gets smooth, and fine detail is lost. That&rsquo;s high bias. If all rows vote, everyone gets the most frequent label, or the mean.</li>
        </ul>
        <p>
          Don&rsquo;t choose <M>k</M> by the errors on the training rows. With <M>{r`k = 1`}</M> each row finds itself, so there are none. Use rows that didn&rsquo;t vote. If you have few, <strong>leave one out</strong>: take one row away, predict it from the others, put it back, and go on
          to the next. Count the errors for each <M>k</M>.
        </p>
        <p>
          With two classes, an odd <M>k</M> avoids ties. With three it doesn&rsquo;t: one vote for each is still possible. Then the nearest of the tied ones decides, or you let closer neighbours count more. In a <strong>weighted vote</strong> each one counts{" "}
          <M>{r`1/d`}</M> or <M>{r`1/d^2`}</M>, and the class with the largest total wins. For a number, take the weighted average, and divide by the sum of the weights.
        </p>

        <h2>The border of one neighbour is made of straight pieces</h2>
        <p>
          With <M>{r`k = 1`}</M>, the border between an orange point <M>{r`\mathbf a`}</M> and a blue point <M>{r`\mathbf b`}</M> runs where both are equally far away. Write the two squared distances, multiply out, and <M>{r`|\mathbf x|^2`}</M> cancels:
        </p>
        <MathBlock>{r`|\mathbf x - \mathbf a|^2 = |\mathbf x - \mathbf b|^2 \qquad\Longleftrightarrow\qquad 2(\mathbf b - \mathbf a) \cdot \mathbf x = |\mathbf b|^2 - |\mathbf a|^2.`}</MathBlock>
        <p>
          That&rsquo;s a line, through the midpoint and at a right angle to the connection. So around each training point there&rsquo;s a cell with straight walls, in which it&rsquo;s the nearest. The border between the classes is made of the walls between cells with
          different labels. Points deep inside their own class don&rsquo;t touch it, and you could throw them away.
        </p>

        <h2>The unit is a hidden weight</h2>
        <p>
          Multiply one feature by 100, and its differences are 100 times as large. Now it decides nearly alone who&rsquo;s near. Nothing about the flats has changed, only metres into centimetres. So <Link href="/learn/databases/types-and-scaling" style={link}>bring all features to one scale</Link> first. And if
          you know that a feature matters more, stretch it on purpose.
        </p>
        <p>A feature that has nothing to do with the target does harm here. It adds noise to every distance, and no training step will switch it off.</p>

        <h2>Numbers instead of labels</h2>
        <p>
          For regression, predict the average of the <M>k</M> targets. With one feature you get a staircase: flat as long as the same rows are nearest, then a jump. An average never leaves the range of its numbers. So the method can&rsquo;t predict
          anything larger than what it has seen, and beyond the last row the prediction stays flat.
        </p>

        <h2>Cheap to train, dear to ask</h2>
        <p>
          Every query goes through all <M>n</M> rows and all <M>d</M> features: <M>{r`n \cdot d`}</M> operations, and you have to keep all the rows. That&rsquo;s the reverse of most models. For a few features, a{" "}
          <Link href="/learn/k-nearest-neighbors/k-d-trees" style={link}>tree of the points</Link> saves most of the work.
        </p>
        <p>
          With many features, something worse happens. A small cube with half the side of a large one holds <M>{r`(\tfrac12)^d`}</M> of its volume. That&rsquo;s a quarter for 2 features, and less than a thousandth for 10. So nobody is really near any more, and the nearest row is almost as far away as the
          farthest. That&rsquo;s <Link href="/learn/k-nearest-neighbors/the-curse-of-dimensionality" style={link}>the curse of dimensionality</Link>.
        </p>

        <Callout color={PINK} title="k-nearest neighbours isn't k-means">
          <p style={{ marginBottom: 0 }}>
            Here <M>k</M> is the number of rows that vote, and the rows have labels. In k-means, <M>k</M> is the number of groups you look for in rows <em>without</em> labels. One predicts, the other sorts. All they share is a letter and a distance.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeKnn} />
        <CodeOutput>{outKnn}</CodeOutput>
        <p>
          The first lines answer one query with three rulers, and they don&rsquo;t agree. Below, each row is left out once and predicted from the others. One voter is too few and nine are too many here.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PINK}
          verify="6, 18, 3, 3, 3, 2"
          title="Three points, three rulers"
          technique="write down the differences once"
          given={<>The query is (0, 0). Point 1 is (0, 5), point 2 is (3, 3), point 3 is (4, 0). For point 2, give the Manhattan distance, the squared Euclidean distance and the largest difference. Then say which point is nearest with each of the three, in the
            same order.</>}
          read={<>Six small numbers.</>}
          plan={<>The differences are the coordinates themselves, because the query is the origin.</>}
          parts={[
            {
              title: <>Manhattan</>,
              steps: [
                { do: <>The query is the origin. So the differences are simply the coordinates of the points.</> },
                { do: <>Add the two differences.</>, math: r`\begin{aligned}\text{point 1:}&\quad 0 + 5 = 5\\ \text{point 2:}&\quad 3 + 3 = 6\\ \text{point 3:}&\quad 4 + 0 = 4\end{aligned}` },
              ],
              so: <>6 for point 2. Point 3 is nearest.</>,
            },
            {
              title: <>Euclid, squared</>,
              steps: [
                { do: <>Square them first, then add.</>, math: r`\begin{aligned}\text{point 1:}&\quad 0 + 25 = 25\\ \text{point 2:}&\quad 9 + 9 = 18\\ \text{point 3:}&\quad 16 + 0 = 16\end{aligned}` },
              ],
              so: <>18 for point 2. Point 3 is nearest.</>,
            },
            {
              title: <>The largest difference</>,
              steps: [
                { do: <>Take the larger of the two.</>, math: r`\begin{aligned}\text{point 1:}&\quad \max(0, 5) = 5\\ \text{point 2:}&\quad \max(3, 3) = 3\\ \text{point 3:}&\quad \max(4, 0) = 4\end{aligned}` },
              ],
              so: <>3 for point 2. Now point 2 is nearest.</>,
            },
          ]}
          answer={<>6, 18 and 3. The nearest are point 3, point 3 and point 2.</>}
          check={<><M>{r`\sqrt{18} \approx 4.24`}</M> lies between 3 and 6, as it must.</>}
          trap={<>Comparing a squared distance with one that isn&rsquo;t squared. Use the squares for all points, or for none.</>}
        />

        <Worked
          n={2}
          accent={PINK}
          verify="1, 3, 1, 0.5625"
          title="One against three"
          technique="add up weights, not heads"
          given={<>With <M>{r`k = 4`}</M>, the neighbours are an orange one at distance 1, and blue ones at the distances 2, 2 and 4. How many votes do orange and blue get in a plain vote? What are their totals with the weights <M>{r`1/d^2`}</M>?</>}
          read={<>The same neighbours, counted in two ways.</>}
          plan={<>First count, then weigh.</>}
          parts={[
            {
              title: <>The plain vote</>,
              steps: [
                { do: <>Every neighbour has one vote. There’s 1 orange one, and there are 3 blue ones.</> },
              ],
              so: <>1 and 3. Blue wins.</>,
            },
            {
              title: <>With weights</>,
              steps: [
                { do: <>Each neighbour now counts <M>{r`\tfrac{1}{d^2}`}</M>, where <M>{r`d`}</M> is its distance. Orange has one, at distance 1.</>, math: r`\frac{1}{1^2} = 1` },
                { do: <>Blue has two at distance 2 and one at distance 4.</>, math: r`\frac{1}{2^2} + \frac{1}{2^2} + \frac{1}{4^2} = 0.25 + 0.25 + 0.0625 = 0.5625` },
              ],
              so: <>1 and 0.5625. Now orange wins.</>,
            },
          ]}
          answer={<>1 and 3 votes, then 1 and 0.5625. With weights, orange wins.</>}
          check={<>With <M>{r`1/d`}</M> it&rsquo;s 1 against <M>{r`\tfrac12 + \tfrac12 + \tfrac14 = 1.25`}</M>, and blue wins again. So the kind of weight matters too.</>}
          trap={<>Weighting with the distance itself. Then the farthest neighbour would count most.</>}
        />

        <Worked
          n={3}
          accent={PINK}
          verify="3, 2, 4, 8, 9"
          title="Where does orange end?"
          technique="equal distances, and the squares cancel"
          given={<>An orange point is at (1, 1), a blue one at (5, 3), and <M>{r`k = 1`}</M>. Give the point where the border crosses the connection of the two. Where does it cross the <M>x</M> axis, and where the <M>y</M> axis? For the query (4, 1), what&rsquo;s{" "}
            <M>{r`2x + y`}</M>, and what colour does it get?</>}
          read={<>The perpendicular line through the middle.</>}
          plan={<>Use <M>{r`2(\mathbf b - \mathbf a) \cdot \mathbf x = |\mathbf b|^2 - |\mathbf a|^2`}</M>, and simplify.</>}
          parts={[
            {
              title: <>Where the border crosses the connection</>,
              steps: [
                { do: <>With <M>{r`k = 1`}</M>, the border is where both points are equally far away. On the connection that’s the midpoint.</>, math: r`\tfrac12\big((1, 1) + (5, 3)\big) = (3, 2)` },
              ],
              so: <>(3, 2)</>,
            },
            {
              title: <>The equation of the border</>,
              steps: [
                { do: <>Write down that a point <M>{r`(x, y)`}</M> is equally far from both.</>, math: r`(x - 1)^2 + (y - 1)^2 = (x - 5)^2 + (y - 3)^2` },
                { do: <>Multiply out. The <M>{r`x^2`}</M> and <M>{r`y^2`}</M> cancel.</>, math: r`-2x + 1 - 2y + 1 = -10x + 25 - 6y + 9` },
                { do: <>Bring <M>{r`x`}</M> and <M>{r`y`}</M> to the left, and divide by 4.</>, math: r`8x + 4y = 32 \;\Rightarrow\; 2x + y = 8` },
                { do: <>On the <M>{r`x`}</M> axis, <M>{r`y`}</M> is 0.</>, math: r`2x = 8 \;\Rightarrow\; x = 4` },
                { do: <>On the <M>{r`y`}</M> axis, <M>{r`x`}</M> is 0.</>, math: r`y = 8` },
              ],
              so: <>4 and 8</>,
            },
            {
              title: <>The query (4, 1)</>,
              steps: [
                { do: <>Put it in.</>, math: r`2 \cdot 4 + 1 = 9` },
                { do: <>That’s more than 8. On which side is blue? Its own point (5, 3) gives <M>{r`2 \cdot 5 + 3 = 13`}</M>, also more than 8. So the query is on blue’s side.</> },
              ],
              so: <>9, and blue</>,
            },
          ]}
          answer={<>(3, 2), then 4 and 8 on the axes. The query gives 9, and it&rsquo;s blue.</>}
          check={<>Directly: from (4, 1) to orange it&rsquo;s <M>{r`3^2 + 0^2 = 9`}</M>, to blue <M>{r`1^2 + 2^2 = 5`}</M>. Blue is closer.</>}
          trap={<>Using the direction from orange to blue as the direction of the border. It&rsquo;s the direction <em>across</em> the border.</>}
        />

        <Worked
          n={4}
          accent={PINK}
          verify="3, 1, 4"
          title="Choosing k by leaving one out"
          technique="each row is tested by all the others"
          given={<><p style={{ margin: "0 0 8px" }}>Seven rows with one feature. How many errors does leaving one out give for <M>{r`k = 1`}</M>, <M>{r`k = 3`}</M> and <M>{r`k = 5`}</M>?</p><RowTable cols="x label" rows="1 A | 3 A | 4 B | 6 A | 12 B | 13 B | 17 B" accent={PINK} /></>}
          read={<>Seven small tests for each <M>k</M>.</>}
          plan={<>The rows are sorted, so the neighbours are always a stretch around the row that&rsquo;s left out.</>}
          parts={[
            {
              title: <>k = 1</>,
              steps: [
                { do: <>Leave out each row in turn, and let its nearest neighbours vote. An error is a vote that differs from the row’s own label. Rows are named by their <M>{r`x`}</M>.</> },
                { do: <>One neighbour decides.</>, math: r`\begin{array}{c|ccccccc} \text{row} & 1 & 3 & 4 & 6 & 12 & 13 & 17 \\ \hline \text{label} & A & A & B & A & B & B & B \\ \text{nearest} & 3 & 4 & 3 & 4 & 13 & 12 & 13 \\ \text{its label} & A & B & A & B & B & B & B \end{array}`, why: <>Rows 3, 4 and 6 are wrong.</> },
              ],
              so: <>3 errors</>,
            },
            {
              title: <>k = 3</>,
              steps: [
                { do: <>Three neighbours vote. Here’s one line for each row.</>, math: r`\begin{array}{c|c|c|c} \text{row} & \text{label} & \text{nearest three} & \text{vote} \\ \hline 1 & A & 3, 4, 6 & A \\ 3 & A & 4, 1, 6 & A \\ 4 & B & 3, 6, 1 & A \\ 6 & A & 4, 3, 1 & A \\ 12 & B & 13, 17, 6 & B \\ 13 & B & 12, 17, 6 & B \\ 17 & B & 13, 12, 6 & B \end{array}`, why: <>Only row 4 is wrong.</> },
              ],
              so: <>1 error</>,
            },
            {
              title: <>k = 5</>,
              steps: [
                { do: <>Now five of the other six vote. If the row left out is an A, only two A are left, against at least three B. So all three A are called B.</> },
                { do: <>Row 4 is a B. Its five nearest are 3, 6, 1, 12 and 13: three A and two B. Wrong as well.</> },
                { do: <>For 12, 13 and 17, the five nearest have three B and two A. These are right.</> },
              ],
              so: <>4 errors</>,
            },
          ]}
          answer={<>3, 1 and 4. Take <M>{r`k = 3`}</M>.</>}
          check={<>Row 4 is wrong each time. It&rsquo;s a B among A&rsquo;s, and no <M>k</M> can repair that.</>}
          trap={<>Forgetting to take the row out. Then <M>{r`k = 1`}</M> has no errors, and always wins.</>}
        />

        <Proof title="which points you may throw away" color={PINK}>
          <p>
            Let <M>{r`k = 1`}</M>. The <strong>cell</strong> of a training point <M>{r`\mathbf a`}</M> holds all <M>{r`\mathbf x`}</M> for which no other point is nearer. For each other point <M>{r`\mathbf b`}</M>, that&rsquo;s one condition,{" "}
            <M>{r`2(\mathbf b - \mathbf a) \cdot \mathbf x \le |\mathbf b|^2 - |\mathbf a|^2`}</M>, one side of a line (or of a plane). A cell is what all these sides have in common. So it has straight walls, and it&rsquo;s convex: if it contains two places, it contains
            everything between them.
          </p>
          <p>
            <strong>Claim.</strong> If all cells that touch the cell of <M>{r`\mathbf a`}</M> have the same label as <M>{r`\mathbf a`}</M>, you can delete <M>{r`\mathbf a`}</M>, and no query changes its label.
          </p>
          <p>
            <strong>Why.</strong> A query outside the cell of <M>{r`\mathbf a`}</M> keeps its nearest point. So take a query <M>{r`\mathbf x`}</M> inside it. After the deletion, its nearest point is some <M>{r`\mathbf b`}</M>. We must show that <M>{r`\mathbf b`}</M> has the right label. Walk in a straight line from{" "}
            <M>{r`\mathbf x`}</M> to <M>{r`\mathbf b`}</M>, and leave <M>{r`\mathbf a`}</M> aside for a moment. At the start, <M>{r`\mathbf b`}</M> is the nearest of the others, and at the end you stand on it. Its cell among the others is convex, so <strong>it&rsquo;s the nearest of the others all the way</strong>.
          </p>
          <p>
            Now bring <M>{r`\mathbf a`}</M> back. At the start <M>{r`\mathbf a`}</M> is the nearest of all, and at the end <M>{r`\mathbf b`}</M> is. In between there&rsquo;s a place where the lead changes hands. There, <M>{r`\mathbf a`}</M> and <M>{r`\mathbf b`}</M> are equally near, and nobody is nearer. So their
            cells touch at that place. By assumption, <M>{r`\mathbf b`}</M> then has the same label as <M>{r`\mathbf a`}</M>, and the query keeps its label. That&rsquo;s the claim.
          </p>
          <p>
            You can use it again and again, one point at a time, with the new cells each time. What&rsquo;s left are the points along the border. <Link href="/learn/support-vector-machines/by-hand" style={link}>Support vector machines</Link> have the same trait.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Knowing who votes before you measure anything. At the edge of the data, in a line of points, or when nearly everyone votes, the voters are fixed, and the distances don&rsquo;t matter any more.</p>
        <Practice accent={PINK} problems={NEIGHBOUR_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/k-nearest-neighbors/the-curse-of-dimensionality", label: "The curse of dimensionality" }}
          next={{ href: "/learn/k-nearest-neighbors/preprocessing-and-encoding", label: "Preprocessing & encoding" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: with endless data, a single neighbour is wrong at most twice as often as the best possible classifier. That surprising promise is <Link href="/learn/k-nearest-neighbors/the-1-nn-error-bound" style={link}>the 1-NN error bound</Link>. And searching by
          distance is how <Link href="/learn/k-nearest-neighbors/case-b-recommendation" style={link}>recommendations</Link> work.
        </p>
      </div>
    </article>
  );
}

const codeKnn = `def manhattan(a, b):
    return sum(abs(x - y) for x, y in zip(a, b))

def euclid(a, b):
    return sum((x - y)**2 for x, y in zip(a, b)) ** 0.5

def largest(a, b):
    return max(abs(x - y) for x, y in zip(a, b))

def neighbours(rows, query, k, distance):
    "measure the distance to every row, and keep the k smallest"
    measured = []
    for point, label in rows:
        measured.append((round(distance(point, query), 2), label))
    measured.sort()
    return measured[:k]

def vote(near):
    labels = [label for d, label in near]
    return max(labels, key=labels.count)

# one query, three rulers
rows = [((9, 8), "no"), ((1, 1), "no"), ((7, 10), "yes"),
        ((5, 0), "yes"), ((6, 10), "yes"), ((7, 5), "no")]
for distance in [manhattan, euclid, largest]:
    near = neighbours(rows, (5, 5), 3, distance)
    print(distance.__name__, near, "->", vote(near))

# one feature, 13 rows. Leave each row out once, and predict it from the others.
lengths = [1.02, 1.31, 1.93, 2.47, 3.08, 3.71, 4.56,
           5.42, 6.19, 7.23, 8.04, 9.17, 10.36]
species = ["A", "A", "B", "A", "A", "A", "A", "B", "B", "B", "A", "B", "B"]
flowers = [((length,), name) for length, name in zip(lengths, species)]
print("leaving one out")
for k in [1, 3, 5, 7, 9]:
    errors = 0
    for i in range(len(flowers)):
        point, label = flowers[i]
        others = flowers[:i] + flowers[i + 1:]
        if vote(neighbours(others, point, k, euclid)) != label:
            errors = errors + 1
    print("k =", k, " errors:", errors, "#" * errors)`;

const outKnn = `manhattan [(2, 'no'), (5, 'yes'), (6, 'yes')] -> yes
euclid [(2.0, 'no'), (5.0, 'no'), (5.0, 'yes')] -> no
largest [(2, 'no'), (4, 'no'), (4, 'no')] -> no
leaving one out
k = 1  errors: 5 #####
k = 3  errors: 3 ###
k = 5  errors: 4 ####
k = 7  errors: 5 #####
k = 9  errors: 7 #######`;
