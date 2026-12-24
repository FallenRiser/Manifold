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
          steps={[
            { math: r`\text{Manhattan:}\quad 5,\ 6,\ 4`, why: <>Add. Point 3 is nearest.</> },
            { math: r`\text{Euclid, squared:}\quad 25,\ 18,\ 16`, why: <>Square and add. Again point 3, but point 2 has moved up to second place.</> },
            { math: r`\text{largest:}\quad 5,\ 3,\ 4`, why: <>Now point 2 is nearest. It lies on the diagonal, and its two equal differences count only once.</> },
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
          steps={[
            { why: <>Plain: 1 for orange, 3 for blue. Blue wins.</> },
            { math: r`\text{orange: } \tfrac11 = 1, \qquad \text{blue: } \tfrac14 + \tfrac14 + \tfrac1{16} = 0.5625`, why: <>Twice as far counts a quarter, four times as far a sixteenth.</> },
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
          steps={[
            { math: r`\tfrac12\big((1, 1) + (5, 3)\big) = (3, 2)`, why: <>The midpoint.</> },
            { math: r`2\,(4, 2) \cdot (x, y) = 34 - 2 = 32 \qquad\Rightarrow\qquad 2x + y = 8`, why: <>Divide by 4.</> },
            { math: r`y = 0:\ x = 4, \qquad x = 0:\ y = 8`, why: <>The two axes.</> },
            { math: r`2 \cdot 4 + 1 = 9 > 8`, why: <>Blue&rsquo;s own point gives <M>{r`2 \cdot 5 + 3 = 13`}</M>, also more than 8. So the query is on blue&rsquo;s side.</> },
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
          steps={[
            { why: <><strong>k = 1.</strong> Row 3 finds 4 (B), row 4 finds 3 (A), row 6 finds 4 (B): three errors. The other four find their own label.</> },
            { why: <><strong>k = 3.</strong> Row 3 now asks 4, 1 and 6, and gets A. Row 6 asks 4, 3 and 1, and gets A. Only row 4 is outvoted by 3, 6 and 1. One error.</> },
            { why: <><strong>k = 5.</strong> Now every row but one votes. When an A is left out, only two A are left, so all three A are called B. Row 4 asks 3, 6, 1, 12 and 13, and gets A. The other three B are right. Four errors.</> },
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

const codeKnn = `from collections import Counter

rulers = {"Manhattan": lambda d: sum(d), "Euclid": lambda d: sum(v * v for v in d) ** 0.5, "largest": lambda d: max(d)}

def neighbours(rows, query, k, ruler):
    gaps = [(rulers[ruler]([abs(a - b) for a, b in zip(x, query)]), label) for x, label in rows]
    return sorted(gaps)[:k]                                    # distance to every row, then the k smallest

def predict(rows, query, k, ruler="Euclid"):
    return Counter(label for _, label in neighbours(rows, query, k, ruler)).most_common(1)[0][0]

rows = [((9, 8), "no"), ((1, 1), "no"), ((7, 10), "yes"), ((5, 0), "yes"), ((6, 10), "yes"), ((7, 5), "no")]
for ruler in rulers:
    near = neighbours(rows, (5, 5), 3, ruler)
    print(f"{ruler:10}", [(round(d, 2), label) for d, label in near], "->", predict(rows, (5, 5), 3, ruler))

flowers = [(1.02, "A"), (1.31, "A"), (1.93, "B"), (2.47, "A"), (3.08, "A"), (3.71, "A"), (4.56, "A"),
           (5.42, "B"), (6.19, "B"), (7.23, "B"), (8.04, "A"), (9.17, "B"), (10.36, "B")]
data = [((x,), label) for x, label in flowers]
print("\\nleaving one out, 13 rows")
for k in (1, 3, 5, 7, 9):
    wrong = sum(predict(data[:i] + data[i + 1:], x, k) != label for i, (x, label) in enumerate(data))
    print(f"k = {k:2}: {wrong} errors", "#" * wrong)`;

const outKnn = `Manhattan  [(2, 'no'), (5, 'yes'), (6, 'yes')] -> yes
Euclid     [(2.0, 'no'), (5.0, 'no'), (5.0, 'yes')] -> no
largest    [(2, 'no'), (4, 'no'), (4, 'no')] -> no

leaving one out, 13 rows
k =  1: 5 errors #####
k =  3: 3 errors ###
k =  5: 4 errors ####
k =  7: 5 errors #####
k =  9: 7 errors #######`;
