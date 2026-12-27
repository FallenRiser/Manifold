import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TwoStepsLab } from "@/components/labs/TwoStepsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { CENTRE_PROBLEMS } from "@/content/learning/centres";

export const metadata = {
  title: "k-means and k-medoids by hand — Manifold",
  description:
    "Two steps, again and again: send each point to its nearest centre, move each centre to the middle. Why the sum never rises, why it stops, how the start decides, what a round costs, and k-medoids with its swaps. A lab, four worked examples and a graded problem set.",
};

const AQUA = "var(--c-clustering)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const ROUNDS: [string, string, string, string][] = [
  ["1", "1 and 3", "{1}   {3, 4, 8, 10, 16}", "1 and 8.2"],
  ["2", "1 and 8.2", "{1, 3, 4}   {8, 10, 16}", "2.67 and 11.33"],
  ["3", "2.67 and 11.33", "the same groups", "stop"],
];

const COMPARE: [string, string, string][] = [
  ["the centre is", "the mean of the group", "one of its points"],
  ["it makes small", "the sum of squared distances", "the sum of distances, of any kind"],
  ["it needs", "coordinates", "only a table of distances"],
  ["an outlier", "pulls the centre along", "hardly matters"],
  ["work in a round", r`n \cdot K \text{ distances}`, r`K(n - K) \text{ swaps, each with a look at all points}`],
];

export default function KMeansByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Clustering", "Core idea"]}
        title={<>k-means and k-medoids by hand</>}
        intro={<>Three ice cream vans park somewhere in a town. Everybody walks to the nearest one. At night each van moves to the middle of its customers, and the next day some people find another van nearer. Where will the vans end up?</>}
      />

      <div className="lesson">
        <h2>Two steps, again and again</h2>
        <p>You choose the number of groups, <M>K</M>, and somehow a first place for each centre. Then you repeat:</p>
        <ol>
          <li><strong>Assign.</strong> Send every point to its nearest centre.</li>
          <li><strong>Update.</strong> Move every centre to the mean of its points.</li>
        </ol>
        <p>Stop when no point changes sides. With the points 1, 3, 4, 8, 10 and 16, and the first centres 1 and 3, it goes like this:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 500 }}>
            <thead><tr>{["round", "centres", "groups", "their means"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{ROUNDS.map((row) => <tr key={row[0]}>{row.map((v, i) => <td key={i} style={{ ...cell, whiteSpace: "pre" }}>{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          On a line you don&rsquo;t need distances: the border is halfway between two centres. In the plane it&rsquo;s a straight line, at a right angle to the connection of the two centres, just as for <Link href="/learn/k-nearest-neighbors/by-hand" style={link}>one nearest neighbour</Link>. So the region of a centre
          never has a dent. If two points belong to it, everything between them does too.
        </p>

        <h2>What gets smaller all the time</h2>
        <p>Behind the two steps stands one number, the sum of the squared distances of all points from their centres:</p>
        <MathBlock>{r`J = \sum_{\text{groups}}\ \sum_{\mathbf x \text{ in the group}}|\mathbf x - \mathbf c|^2.`}</MathBlock>
        <p>
          Assigning can&rsquo;t raise it, because each point chooses the smallest distance. Updating can&rsquo;t raise it either, because the mean is the best centre for squared distances. There are only finitely many groupings, so it has to stop. But nothing here says that it stops at the <em>best</em> one.
        </p>
        <p>For a single group of <M>n</M> points with the mean <M>{r`\mathbf m`}</M>, there are two handy ways to get its part of <M>J</M> without all those distances:</p>
        <MathBlock>{r`\sum|\mathbf x|^2 - n|\mathbf m|^2 \qquad = \qquad \frac1n\sum_{\text{pairs}}|\mathbf x_i - \mathbf x_j|^2.`}</MathBlock>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Nine points form three clear groups. Two of the three centres start near the same group, and the third one between the other two groups. What happens after many rounds?</>}
          options={["Every centre finds a group of its own", "It stops with one group cut in two, and the other two joined", "It never stops", "The sum rises for a while and then falls"]}
          nudge="Locked in. The lab starts exactly like that. Press the button until it stops."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Press the button until nothing changes, and read what the sum could have been. Then drag one of the two upper centres down to another group, and run it again. Can you find a start that ends differently from both?</>}
          insight={<>The sum fell at every step, and still it stopped at about 77, when 3.83 was possible. No single step can take a centre from the upper group and carry it across the empty middle, because on the way everything would get worse. So the start decides. That&rsquo;s why you run it many times, and keep the smallest sum.</>}
        >
          <TwoStepsLab />
        </LabFrame>

        <h2>A better start</h2>
        <p>
          <strong>k-means++</strong> spreads the first centres out. The first one is a random point. Each further one is drawn with a chance proportional to the <em>squared distance</em> from the nearest centre so far. So a far-off group is likely to get a centre, and a neighbour of a centre isn&rsquo;t.
        </p>

        <h2>How many groups?</h2>
        <p>
          Not the number with the smallest <M>J</M>. The smallest possible <M>J</M> never grows when you allow one more group, and with a group for each point it&rsquo;s 0. Draw it against <M>K</M>, and look for the bend where more groups stop helping much. Or let the purpose decide: how many vans can you pay for?
        </p>

        <h2>What it costs</h2>
        <p>
          One round compares every point with every centre: <M>{r`n \cdot K`}</M> distances, each over <M>d</M> coordinates. So <M>{r`n \cdot K \cdot d`}</M> for a round, times the number of rounds, which is usually small. It never compares two points with each other. That makes it one of the few methods for grouping millions of rows.
        </p>

        <h2>k-medoids: the centre has to be one of you</h2>
        <p>
          Take a point of the group as its centre: the <strong>medoid</strong>, the one with the smallest sum of distances to the others. No means are needed, so any table of distances will do.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["", "k-means", "k-medoids"].map((h, i) => <th key={i} style={head}>{h}</th>)}</tr></thead>
            <tbody>{COMPARE.map(([a, b, c]) => <tr key={a}><td style={{ ...cell, fontWeight: 600 }}>{a}</td><td style={cell}>{b.includes("\\") ? <M>{b}</M> : b}</td><td style={cell}>{c.includes("\\") ? <><M>{r`K(n - K)`}</M> swaps, each with a look at all points</> : c}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          The usual method works with <strong>swaps</strong>. Take one medoid out, put another point in, send everybody to the nearest medoid, and add up the distances. If the best of all swaps lowers the sum, do it, and start again. If none does, stop. Here too, the end can be a good grouping without being the best one.
        </p>

        <h2>When both are the wrong tool</h2>
        <ul>
          <li><strong>Rings, crescents, long bands.</strong> Regions without dents can&rsquo;t follow them.</li>
          <li><strong>Groups of very different width.</strong> A wide cloud next to a small one loses its edge to the small one, because the border is halfway.</li>
          <li><strong>Outliers.</strong> A single point far out may get a centre of its own, or drag one along. k-medoids holds out better.</li>
          <li><strong>Different units.</strong> A feature in centimetres outweighs one in metres. Scale first.</li>
        </ul>

        <Callout color={AQUA} title="Finished isn't the same as best">
          <p style={{ marginBottom: 0 }}>
            &ldquo;It has converged&rdquo; only means that neither of the two steps changes anything. It doesn&rsquo;t mean that the groups are real, or that no better ones exist. Moving a single point to the other group and correcting <em>both</em> means can still lower the sum, although the point is nearer to its own centre.
            k-means never tries that.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeGroups} />
        <CodeOutput>{outGroups}</CodeOutput>
        <p>
          The first line is the table from above. Then every pair of points gets its turn as the start, and the program counts where the 15 runs end. Nine reach the best sum, and six get stuck. The last part is k-medoids on the same numbers, with 90 added. Its centres are always points, but with two of them it, too, spends one on the outlier.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={AQUA}
          verify="8/3, 34/3, 118/3"
          title="A run on a line"
          technique="only the border counts"
          given={<>The points are 1, 3, 4, 8, 10 and 16, and the centres start at 1 and 3. Run k-means until it stops. Give the two centres as fractions, the smaller one first, and the sum of the squared distances.</>}
          read={<>The table from the beginning of the page, with exact numbers.</>}
          plan={<>In each round: find the border, cut, take two means.</>}
          parts={[
            {
              title: <>The run</>,
              steps: [
                { do: <><strong>Round 1.</strong> The centres are 1 and 3. The border is halfway between them.</>, math: r`\frac{1 + 3}{2} = 2 \;\Rightarrow\; \{1\} \text{ and } \{3, 4, 8, 10, 16\}` },
                { do: <>Move each centre to the mean of its group.</>, math: r`1 \qquad\text{and}\qquad \frac{3 + 4 + 8 + 10 + 16}{5} = \frac{41}{5} = 8.2` },
                { do: <><strong>Round 2.</strong> Find the new border, and sort again.</>, math: r`\frac{1 + 8.2}{2} = 4.6 \;\Rightarrow\; \{1, 3, 4\} \text{ and } \{8, 10, 16\}` },
                { do: <>The new means:</>, math: r`\frac{1 + 3 + 4}{3} = \frac83 \qquad\text{and}\qquad \frac{8 + 10 + 16}{3} = \frac{34}{3}` },
                { do: <><strong>Round 3.</strong> The border is now</>, math: r`\frac12\left(\frac83 + \frac{34}{3}\right) = \frac12 \cdot 14 = 7`, why: <>The groups stay the same. So it stops.</> },
              ],
              so: <><M>{r`\tfrac83`}</M> and <M>{r`\tfrac{34}{3}`}</M></>,
            },
            {
              title: <>The sum of the squared distances</>,
              steps: [
                { do: <>For one group, that’s the sum of the squares minus the square of the sum over the number of points.</>, math: r`\begin{aligned}\{1, 3, 4\}:&\quad (1 + 9 + 16) - \frac{8^2}{3} = 26 - \frac{64}{3} = \frac{14}{3}\\ \{8, 10, 16\}:&\quad (64 + 100 + 256) - \frac{34^2}{3} = 420 - \frac{1156}{3} = \frac{104}{3}\end{aligned}` },
                { do: <>Add the two.</>, math: r`\frac{14}{3} + \frac{104}{3} = \frac{118}{3} \approx 39.3` },
              ],
              so: <><M>{r`\tfrac{118}{3}`}</M></>,
            },
          ]}
          answer={<><M>{r`\tfrac83`}</M> and <M>{r`\tfrac{34}3`}</M>, with <M>{r`J = \tfrac{118}3 \approx 39.3`}</M>.</>}
          check={<>Is it the best? With 16 alone, the others have the mean 5.2 and the sum <M>{r`190 - 135.2 = 54.8`}</M>. The other cuts are worse still. So this time the run was lucky.</>}
          trap={<>Moving the centres after every single point. In this method, all points are assigned first, and then all centres move.</>}
        />

        <Worked
          n={2}
          accent={AQUA}
          verify="36, 4"
          title="Stuck at once"
          technique="check both steps on the proposed end"
          given={<>Four points are the corners of a rectangle: (0, 0), (0, 2), (6, 0) and (6, 2). The centres start at (3, 0) and (3, 2). What&rsquo;s the sum of the squared distances when k-means stops? And what&rsquo;s the smallest possible one with two groups?</>}
          read={<>A start with a lot of symmetry.</>}
          plan={<>Do one round, and see whether anything moves. Then think which points belong together.</>}
          parts={[
            {
              title: <>Where it stops</>,
              steps: [
                { do: <>The centres are (3, 0) and (3, 2). The points (0, 0) and (6, 0) are nearer to the first, and (0, 2) and (6, 2) to the second.</> },
                { do: <>Take the means of these groups.</>, math: r`\tfrac12\big((0, 0) + (6, 0)\big) = (3, 0), \qquad \tfrac12\big((0, 2) + (6, 2)\big) = (3, 2)`, why: <>The centres don’t move. It stops at once.</> },
                { do: <>Every point is 3 away from its centre.</>, math: r`4 \cdot 3^2 = 36` },
              ],
              so: <>36</>,
            },
            {
              title: <>The best with two groups</>,
              steps: [
                { do: <>Put the two left points together, and the two right ones. The centres are (0, 1) and (6, 1), and every point is 1 away from its own.</>, math: r`4 \cdot 1^2 = 4` },
              ],
              so: <>4</>,
            },
          ]}
          answer={<>36, and 4.</>}
          check={<>Make the rectangle longer, and the bad result can be as many times worse as you like: with the width <M>w</M> it&rsquo;s <M>{r`w^2`}</M> against 4. There&rsquo;s no guarantee for a single run.</>}
          trap={<>Believing that a bad start only means more rounds. Here it means no round at all.</>}
        />

        <Worked
          n={3}
          accent={AQUA}
          verify="8, 6, 8"
          title="A swap in k-medoids"
          technique="add up the distances to the nearer medoid"
          given={<>Six points: A (1, 1), B (2, 1), C (1, 3), D (7, 4), E (8, 6) and F (7, 6). Distances are Manhattan, columns plus rows. The medoids are A and D. What&rsquo;s the sum of the distances? What is it if F takes the place of D? And how many swaps are there to try in one round?</>}
          read={<>Two groups that are far apart: A, B, C and D, E, F.</>}
          plan={<>The groups don&rsquo;t change, so add up the distances inside each.</>}
          parts={[
            {
              title: <>With A and D</>,
              steps: [
                { do: <>A, B and C belong to A, since D is far away. E and F belong to D. Add columns and rows.</>, math: r`\begin{aligned}AB:&\quad |2 - 1| + |1 - 1| = 1\\ AC:&\quad |1 - 1| + |3 - 1| = 2\\ DE:&\quad |8 - 7| + |6 - 4| = 3\\ DF:&\quad |7 - 7| + |6 - 4| = 2\end{aligned}` },
                { do: <>Add them up. The medoids themselves cost nothing.</>, math: r`1 + 2 + 3 + 2 = 8` },
              ],
              so: <>8</>,
            },
            {
              title: <>With A and F</>,
              steps: [
                { do: <>The left group stays as it is: 3. On the right, measure from F now.</>, math: r`\begin{aligned}FD:&\quad |7 - 7| + |6 - 4| = 2\\ FE:&\quad |8 - 7| + |6 - 6| = 1\end{aligned}` },
                { do: <>Add.</>, math: r`3 + 2 + 1 = 6` },
              ],
              so: <>6. The swap pays.</>,
            },
            {
              title: <>The swaps in one round</>,
              steps: [
                { do: <>Each of the 2 medoids can be replaced by each of the 4 other points.</>, math: r`2 \cdot 4 = 8` },
              ],
              so: <>8</>,
            },
          ]}
          answer={<>8 before, 6 after, and 8 swaps to try.</>}
          check={<>In the left group, B would cost <M>{r`1 + 3 = 4`}</M> and C <M>{r`2 + 3 = 5`}</M>, both more than A&rsquo;s 3. So after the swap, it&rsquo;s finished.</>}
          trap={<>Forgetting that a swap may send points to the <em>other</em> group. Here the two are too far apart for that, but look before you add.</>}
        />

        <Worked
          n={4}
          accent={AQUA}
          verify="20, 3, 91, 5"
          title="One wild point"
          technique="the mean adds everything up, the medoid counts neighbours"
          given={<>The points are 1, 2, 3, 4 and 90, in a single group. Where&rsquo;s the centre of k-means, and where&rsquo;s the medoid? How large is the sum of the distances from the medoid? And with <M>{r`K = 2`}</M>, what&rsquo;s the smallest <M>J</M> of k-means?</>}
          read={<>One outlier among five numbers.</>}
          plan={<>The mean, then the middle point. For two groups, think where a cut pays most.</>}
          parts={[
            {
              title: <>The centre of k-means</>,
              steps: [
                { do: <>It’s the mean.</>, math: r`\frac{1 + 2 + 3 + 4 + 90}{5} = \frac{100}{5} = 20` },
              ],
              so: <>20. No point is anywhere near it.</>,
            },
            {
              title: <>The medoid</>,
              steps: [
                { do: <>It has to be one of the points, with the smallest sum of distances. On a line, that’s the one in the middle: 3.</>, math: r`|1 - 3| + |2 - 3| + |3 - 3| + |4 - 3| + |90 - 3| = 2 + 1 + 0 + 1 + 87 = 91` },
              ],
              so: <>3, with the sum 91</>,
            },
            {
              title: <>Two groups</>,
              steps: [
                { do: <>The 90 gets a centre of its own and costs nothing. The other four have the mean 2.5.</>, math: r`(1 - 2.5)^2 + (2 - 2.5)^2 + (3 - 2.5)^2 + (4 - 2.5)^2 = 2.25 + 0.25 + 0.25 + 2.25 = 5` },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>20, 3 and 91, and then 5.</>}
          check={<>Move 90 to 900: the mean becomes 182, and the medoid is still 3.</>}
          trap={<>Being happy about the 5. k-means has spent one of its two centres on a single odd point, and the other four have to share the rest.</>}
        />

        <Proof title="why the sum never rises, and why it stops" color={AQUA}>
          <p>
            <strong>Assign.</strong> With the centres fixed, each point adds the squared distance from its own centre to <M>J</M>. It changes only to a centre that&rsquo;s nearer. So no term grows.
          </p>
          <p>
            <strong>Update.</strong> With the groups fixed, look at one group of <M>n</M> points with the mean <M>{r`\mathbf m`}</M>, and any other place <M>{r`\mathbf c`}</M>. Write <M>{r`\mathbf x - \mathbf c = (\mathbf x - \mathbf m) + (\mathbf m - \mathbf c)`}</M> and square:
          </p>
          <MathBlock>{r`\sum|\mathbf x - \mathbf c|^2 = \sum|\mathbf x - \mathbf m|^2 + 2(\mathbf m - \mathbf c) \cdot \sum(\mathbf x - \mathbf m) + n|\mathbf m - \mathbf c|^2.`}</MathBlock>
          <p>
            The middle term is 0, because the distances from the mean, with their signs, add up to nothing. So any other centre costs <M>{r`n|\mathbf m - \mathbf c|^2`}</M> more. That also tells you how much the update has won: <M>n</M> times the squared step of the centre.
          </p>
          <p>
            <strong>The end.</strong> Suppose that a round changes the groups. A point only changes sides if the other centre is <em>strictly</em> nearer, so <M>J</M> has really fallen. After each update, <M>J</M> depends on the grouping alone. So no grouping can ever come back. There are at most <M>{r`K^n`}</M> groupings. After
            finitely many rounds there&rsquo;s no change, and that&rsquo;s the end.
          </p>
          <p>
            The argument needs squared distances and means together. Use other distances and still move to the mean, and the sum may rise. For plain distances on a line, the right centre is the median. For a centre that must be a point, it&rsquo;s the medoid.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Knowing which groupings are possible at all. On a line they&rsquo;re cuts, in the plane they have no dents. And a group&rsquo;s sum can be read off its pairs, its squares or its size, without ever looking for the centre.</p>
        <Practice accent={AQUA} problems={CENTRE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/k-means/k-medoids", label: "k-medoids (PAM)" }}
          next={{ href: "/learn/k-means/k-medians-and-k-modes", label: "k-medians & k-modes" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: if you don&rsquo;t want to choose <M>K</M> in advance, build the groups up from single points, with <Link href="/learn/k-means/hierarchical-clustering" style={link}>hierarchical clustering</Link>. And if a point may belong to two groups by halves, that&rsquo;s a{" "}
          <Link href="/learn/k-means/k-means-as-em" style={link}>mixture of normal clouds</Link>.
        </p>
      </div>
    </article>
  );
}

const codeGroups = `def k_means(points, a, b):
    "two groups with the centres a and b. Go on until nobody changes groups"
    old_groups = None
    while True:
        # step 1: every point goes to the nearer centre
        near_a = [p for p in points if (p - a)**2 <= (p - b)**2]
        near_b = [p for p in points if (p - a)**2 > (p - b)**2]
        if (near_a, near_b) == old_groups:
            break
        old_groups = (near_a, near_b)
        # step 2: every centre moves to the mean of its group
        a = sum(near_a) / len(near_a)
        b = sum(near_b) / len(near_b)
    total = sum((p - a)**2 for p in near_a) + sum((p - b)**2 for p in near_b)
    return a, b, round(total, 2)

points = [1, 3, 4, 8, 10, 16]
a, b, total = k_means(points, 1, 3)
print("from 1 and 3: centres", round(a, 2), "and", round(b, 2), "  sum", total)

# every pair of points as the start
ends = {}
for i in range(len(points)):
    for j in range(i + 1, len(points)):
        a, b, total = k_means(points, points[i], points[j])
        ends[total] = ends.get(total, 0) + 1
for total in sorted(ends):
    print("sum", total, "is reached from", ends[total], "of 15 starts")

# k-medoids: the centres have to be points, and distances aren't squared
def cost(points, a, b):
    return sum(min(abs(p - a), abs(p - b)) for p in points)

points = [1, 3, 4, 8, 10, 16, 90]
a, b = 1, 3
while True:
    print("medoids", sorted([a, b]), "  cost", cost(points, a, b))
    # try every swap: one medoid goes, another point takes its place
    best = (cost(points, a, b), a, b)
    for p in points:
        if p != a and p != b:
            best = min(best, (cost(points, p, b), p, b), (cost(points, a, p), a, p))
    if best[0] == cost(points, a, b):
        break                                         # no swap is cheaper
    a, b = best[1], best[2]`;

const outGroups = `from 1 and 3: centres 2.67 and 11.33   sum 39.33
sum 39.33 is reached from 9 of 15 starts
sum 44.0 is reached from 3 of 15 starts
sum 54.8 is reached from 3 of 15 starts
medoids [1, 3]   cost 113
medoids [3, 90]   cost 28
medoids [4, 90]   cost 26`;
