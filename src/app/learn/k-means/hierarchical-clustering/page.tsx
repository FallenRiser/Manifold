import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Snippet } from "@/components/Snippet";
import { Practice } from "@/components/Practice";
import { Dendro } from "@/components/dendro";
import { GraphDraw } from "@/components/drawings";
import { RowTable } from "@/components/dbDraw";
import { LinkageLab } from "@/components/labs/LinkageLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { LINKAGE_PROBLEMS } from "@/content/learning/linkage";

export const metadata = {
  title: "Hierarchical clustering — Manifold",
  description:
    "Join the two nearest groups, again and again, and draw the family tree. Single, complete, average, centroid and Ward linkage, reading and cutting a dendrogram, chaining, splitting from the top, and the link to the shortest tree. A lab, four worked examples and a graded problem set.",
};

const AQUA = "var(--c-clustering)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const LINKS: [string, React.ReactNode, string][] = [
  ["single", "the smallest distance between a member of one and a member of the other", "follows long and bent shapes, and makes chains"],
  ["complete", "the largest such distance", "compact groups of similar width. One point far out disturbs it"],
  ["average", "the mean of all such distances", "a compromise between the two"],
  ["centroid", "the distance of the two means", "a later join can be lower than an earlier one"],
  ["Ward", <>how much the sum of squared distances grows: <M>{r`\tfrac{n_1n_2}{n_1 + n_2}|\mathbf m_1 - \mathbf m_2|^2`}</M></>, "round groups of similar size, close to k-means"],
];

const EDGES_AT: Record<string, [number, number]> = { A: [0, 0], B: [0, 1.5], C: [1.2, 0.8], D: [2.5, 0.2], E: [2.6, 1.6], F: [3.8, 0.8] };

export default function HierarchicalPage() {
  return (
    <article>
      <LessonHeader
        chips={["Clustering", "Core idea"]}
        title={<>Hierarchical clustering</>}
        intro={<>You have forty languages, and a number for each pair that says how different they are. How many families are there? You don&rsquo;t know. So start with the two that are most alike, and build the family tree from the bottom.</>}
      />

      <div className="lesson">
        <h2>Join the two nearest, again and again</h2>
        <p>At first, every object is a group of its own. Then:</p>
        <ol>
          <li>Find the two groups that are nearest to each other.</li>
          <li>Join them, and write down how far apart they were. That&rsquo;s the <strong>height</strong> of the join.</li>
          <li>Go on until everything is in one group.</li>
        </ol>
        <p>
          For <M>n</M> objects that&rsquo;s <M>{r`n - 1`}</M> joins. This is <strong>bottom-up</strong> or agglomerative clustering. You don&rsquo;t have to say how many groups you want, and you don&rsquo;t need coordinates. A table of distances is enough.
        </p>

        <h2>How far apart are two groups?</h2>
        <p>Between two objects, you know the distance. For groups you have to decide, and this decision, the <strong>linkage</strong>, shapes the result:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 580 }}>
            <thead><tr>{["linkage", "the distance of two groups is", "what it tends to do"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{LINKS.map(([n, d, w]) => <tr key={n}><td style={{ ...cell, fontWeight: 600 }}>{n}</td><td style={cell}>{d}</td><td style={cell}>{w}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          On paper, you update the table after each join. If A and B have become one group, its distance to any other group C is the smaller of the two old numbers (single), the larger one (complete), or their average (average linkage), where a group with more members counts more. The objects themselves are never needed again.
        </p>
        <p>Take the numbers 1, 3, 6, 10 and 18. Here are their trees with single and with complete linkage:</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", justifyContent: "center" }}>
          <div style={{ flex: "1 1 230px", maxWidth: 330 }}><Dendro t="[[[[1 3 2] 6 3] 10 4] 18 8]" ticks={[0, 4, 8]} label="single linkage: joins at 2, 3, 4 and 8" /></div>
          <div style={{ flex: "1 1 230px", maxWidth: 330 }}><Dendro t="[[[1 3 2] [6 10 4] 9] 18 17]" ticks={[0, 5, 10, 15]} label="complete linkage: joins at 2, 4, 9 and 17" /></div>
        </div>
        <p>
          The first join is the same, because single objects leave nothing to decide. Then the ways part. For single linkage, 6 is only 3 away from the group of 1 and 3. For complete linkage it&rsquo;s 5 away, and 10 is nearer.
        </p>

        <h2>Reading the tree</h2>
        <p>Such a tree is called a <strong>dendrogram</strong>. Three rules:</p>
        <ul>
          <li><strong>Cut it.</strong> A horizontal line at the height <M>h</M> gives you the groups at that moment. Their number is one more than the number of joins above the line. A good place is often where a long stretch passes without any join.</li>
          <li><strong>Climb it.</strong> To compare two objects, climb until they meet. The height of that join says how far you had to go.</li>
          <li><strong>Ignore the order at the bottom.</strong> At every join, the two sides can be swapped.</li>
        </ul>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Eight points stand in a long row, close together. Three more form a small group some way off. You want two groups. Which linkage keeps the whole row in one piece?</>}
          options={["single", "complete", "Ward", "all of them"]}
          nudge="Locked in. The lab starts with these eleven points. Switch between the linkages."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Keep two groups, and compare the four linkages. Then go to three groups. Which cuts are the same? At last, use single linkage with two groups, and drag D upwards out of the row. What happens to the groups?</>}
          insight={<>Single linkage walks along the row from neighbour to neighbour, and never asks how long it has become. Complete linkage and Ward look at the whole group. For them, half a row and the three points are closer together than the two ends of the row. Neither is wrong. They have different ideas of what a group is. But one missing stone is enough to break a chain.</>}
        >
          <LinkageLab />
        </LabFrame>

        <h2>Single linkage is the shortest tree in disguise</h2>
        <p>
          Think of all objects as places, and connect them with the shortest possible net of roads. The method for that: go through all connections from short to long, and build each one that joins two parts that aren&rsquo;t connected yet. That&rsquo;s word for word what single linkage does. So its joins are the edges of the{" "}
          <strong>minimum spanning tree</strong>, in order of length. For <M>K</M> groups, take that tree and remove the <M>{r`K - 1`}</M> longest edges.
        </p>
        <p>
          It also explains the chains. Two objects are together at the height <M>h</M> as soon as you can walk from one to the other in steps of at most <M>h</M>, over other objects as stepping stones.
        </p>

        <h2>From the top down</h2>
        <p>
          You can also start with everything in one group and split. For a group of <M>n</M> objects there are <M>{r`2^{n - 1} - 1`}</M> ways to split it in two, far too many to try. So <strong>top-down</strong> (divisive) methods use a shortcut: run <Link href="/learn/k-means/by-hand" style={link}>k-means</Link> with two centres, or
          take out the object that&rsquo;s farthest from all others and let those follow that are nearer to it. Then split the group that needs it most, and so on. It pays if you only want a few large groups, because then you can stop early. And the first split sees all the data, while the first joins of a bottom-up method only see pairs.
        </p>

        <h2>What it costs</h2>
        <p>
          The table alone has <M>{r`\tfrac{n(n - 1)}2`}</M> distances. Looking for the smallest one in every round takes about <M>{r`n^3`}</M> steps in all if you do it naively, and about <M>{r`n^2`}</M> with clever bookkeeping. That&rsquo;s fine for thousands of objects and hopeless for millions. And it&rsquo;s greedy: what&rsquo;s been
          joined stays joined, even if it turns out to have been a mistake.
        </p>

        <Callout color={AQUA} title="A tree always looks like structure">
          <p style={{ marginBottom: 0 }}>
            Give the method pure noise, and you&rsquo;ll get a beautiful tree too. It will always have a last join, and it will always fall into two parts. So before you believe in groups, look at the heights. If the joins climb evenly, there&rsquo;s probably nothing there. If there&rsquo;s a long stretch without a join, something is.
          </p>
        </Callout>

        <p>
          The program starts with every number as its own group, and joins the two nearest groups until one is left. “Nearest” is the only thing that changes between the three runs.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeLink} />
        <CodeOutput>{outLink}</CodeOutput>
        <p>
          The same five numbers, three times. Only the function that says how far apart two groups are is different.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={AQUA}
          verify="5, 9, 7.25"
          title="One table, three linkages"
          technique="update the table after each join"
          given={<>
            <p style={{ margin: 0 }}>These are the distances between four objects. The first join is P with Q at 3, the second R with S at 4, for each of the three linkages. At which height is the third join with single, with complete and with average linkage?</p>
            <RowTable cols="object P Q R S" rows="P 0 3 7 9 | Q 3 0 5 8 | R 7 5 0 4 | S 9 8 4 0" accent={AQUA} />
          </>}
          read={<>Two groups of two are left, and four distances between them.</>}
          plan={<>First make sure that the second join is right for all three. Then smallest, largest, mean.</>}
          parts={[
            {
              title: <>Single linkage</>,
              steps: [
                { do: <>After the first two joins, two groups are left: P with Q, and R with S. Look up the four distances between them.</>, math: r`PR = 7, \qquad PS = 9, \qquad QR = 5, \qquad QS = 8` },
                { do: <>The distance of two groups is the smallest of them.</>, math: r`\min(7, 9, 5, 8) = 5` },
              ],
              so: <>5</>,
            },
            {
              title: <>Complete linkage</>,
              steps: [
                { do: <>Now it’s the largest.</>, math: r`\max(7, 9, 5, 8) = 9` },
              ],
              so: <>9</>,
            },
            {
              title: <>Average linkage</>,
              steps: [
                { do: <>Now it’s the mean.</>, math: r`\frac{7 + 9 + 5 + 8}{4} = \frac{29}{4} = 7.25` },
              ],
              so: <>7.25</>,
            },
          ]}
          answer={<>5, 9 and 7.25.</>}
          check={<>By the update rule, the average is <M>{r`\tfrac{6 + 8.5}2 = 7.25`}</M>, from the numbers in the first step.</>}
          trap={<>Taking the distance of P and Q into the mean. Only pairs with one member on each side count.</>}
        />

        <Worked
          n={2}
          accent={AQUA}
          verify="24, 32/3, 44/3"
          title="What does Ward join next?"
          technique="the price of a join"
          given={<>The groups are {"{2, 4}"}, {"{9}"} and {"{12, 14}"}. By how much does the sum of squared distances grow if you join {"{2, 4}"} with {"{9}"}? And {"{9}"} with {"{12, 14}"}? After the cheaper of the two, how large is the whole sum?</>}
          read={<>Three groups with the means 3, 9 and 13.</>}
          plan={<>The formula for the growth, twice. Then add it to what&rsquo;s already there.</>}
          parts={[
            {
              title: <>Join <M>{r`\{2, 4\}`}</M> with <M>{r`\{9\}`}</M></>,
              steps: [
                { do: <>When two groups with <M>{r`n_1`}</M> and <M>{r`n_2`}</M> objects join, the sum of the squares grows by</>, math: r`\frac{n_1 n_2}{n_1 + n_2}(m_1 - m_2)^2` },
                { do: <>The means are 3 and 9, and the sizes 2 and 1.</>, math: r`\frac{2 \cdot 1}{2 + 1}(9 - 3)^2 = \frac23 \cdot 36 = 24` },
              ],
              so: <>24</>,
            },
            {
              title: <>Join <M>{r`\{9\}`}</M> with <M>{r`\{12, 14\}`}</M></>,
              steps: [
                { do: <>The means are 9 and 13, and the sizes 1 and 2.</>, math: r`\frac{1 \cdot 2}{1 + 2}(13 - 9)^2 = \frac23 \cdot 16 = \frac{32}{3}` },
              ],
              so: <><M>{r`\tfrac{32}{3}`}</M>. That’s cheaper.</>,
            },
            {
              title: <>The whole sum afterwards</>,
              steps: [
                { do: <>Before the join, 2 and 4 are 1 away from their mean each, and so are 12 and 14.</>, math: r`(1 + 1) + 0 + (1 + 1) = 4` },
                { do: <>Add the growth.</>, math: r`4 + \frac{32}{3} = \frac{44}{3} \approx 14.7` },
              ],
              so: <><M>{r`\tfrac{44}{3}`}</M></>,
            },
          ]}
          answer={<>24, <M>{r`\tfrac{32}3`}</M>, and <M>{r`\tfrac{44}3 \approx 14.7`}</M>.</>}
          check={<>Directly: 9, 12 and 14 have the mean <M>{r`\tfrac{35}3`}</M>, and <M>{r`421 - \tfrac{1225}3 = \tfrac{38}3`}</M>. With the 2 of the other group that&rsquo;s <M>{r`\tfrac{44}3`}</M>.</>}
          trap={<>Joining {"{2, 4}"} with {"{12, 14}"} isn&rsquo;t even close: <M>{r`\tfrac44 \cdot 100 = 100`}</M>. But don&rsquo;t forget to compare it.</>}
        />

        <Worked
          n={3}
          accent={AQUA}
          verify="3, 2, 9, 3"
          title="Reading a tree"
          technique="count joins above the cut, and climb to compare"
          given={<>
            <p style={{ margin: "0 0 6px" }}>How many groups are there at the height 3.5, and how many at 5? At which height do A and F meet, and at which A and C?</p>
            <Dendro t="[[[A B 1] C 3] [[D E 2] F 4] 9]" ticks={[0, 3, 6, 9]} label="a tree: A and B join at 1, D and E at 2, C joins A B at 3, F joins D E at 4, everything at 9" max={330} accent={AQUA} />
          </>}
          read={<>Six objects, and five joins at 1, 2, 3, 4 and 9.</>}
          plan={<>Count the joins above each cut. For pairs, climb from both until the lines meet.</>}
          parts={[
            {
              title: <>The groups at a height</>,
              steps: [
                { do: <>At the bottom there are 6 groups. Every join below the cut makes one less.</> },
                { do: <><strong>At 3.5:</strong> the joins at 1, 2 and 3 have happened.</>, math: r`6 - 3 = 3`, why: <>A, B and C together, D with E, and F alone.</> },
                { do: <><strong>At 5:</strong> the join at 4 has happened as well.</>, math: r`6 - 4 = 2` },
              ],
              so: <>3 and 2 groups</>,
            },
            {
              title: <>Where two objects meet</>,
              steps: [
                { do: <>Go up from both until you’re in the same group. A is in the left half and F in the right one. The halves only meet at the top.</> },
                { do: <>C joins the group of A at the height 3.</> },
              ],
              so: <>A and C: 3</>,
            },
          ]}
          answer={<>3 and 2 groups, then 9 and 3.</>}
          check={<>Between 4 and 9 nothing happens. That long stretch is the best place to cut, so two groups are the natural answer here.</>}
          trap={<>Saying that C and D are similar because they stand side by side. They meet at 9.</>}
        />

        <Worked
          n={4}
          accent={AQUA}
          verify="1, 2, 3, 5, 7, 3"
          title="Single linkage from a road map"
          technique="the shortest tree, edge by edge"
          given={<>
            <p style={{ margin: "0 0 8px" }}>The numbers are distances. All distances that aren&rsquo;t drawn are larger than 10. At which heights does single linkage join, from first to last? How many objects does the largest group have when three groups are left?</p>
            <GraphDraw g="A-B:2 A-C:4 B-C:3 B-E:8 C-D:7 D-E:1 D-F:6 E-F:5" at={EDGES_AT} unit={82} max={420} accent={AQUA} label="edges A B 2, A C 4, B C 3, B E 8, C D 7, D E 1, D F 6, E F 5" />
          </>}
          read={<>Six objects, so five joins.</>}
          plan={<>Go through the edges from short to long. Skip an edge if its ends are together already.</>}
          parts={[
            {
              title: <>The heights</>,
              steps: [
                { do: <>Single linkage always joins along the shortest distance that’s left. So go through the edges from short to long. If both ends are in the same group already, skip the edge.</>, why: <><Snippet>{"1  D-E    join\n2  A-B    join\n3  B-C    join\n4  A-C    skip: both are with B\n5  E-F    join\n6  D-F    skip: both are with E\n7  C-D    join, and everything is connected"}</Snippet></> },
              ],
              so: <>1, 2, 3, 5 and 7</>,
            },
            {
              title: <>The largest group when three are left</>,
              steps: [
                { do: <>Start with 6 groups. After three joins there are 3. These are the joins at 1, 2 and 3.</>, why: <>The groups are A, B, C, then D, E, and F alone.</> },
              ],
              so: <>3 objects</>,
            },
          ]}
          answer={<>1, 2, 3, 5 and 7, and the largest group has 3 objects.</>}
          check={<>The five edges form a tree on six places. For three groups, take away its two longest edges, 7 and 5: that gives A, B, C and D, E and F again.</>}
          trap={<>Counting the skipped edges as joins. A join needs two different groups.</>}
        />

        <Proof title="who is together at the height h" color={AQUA}>
          <p>
            Say that two objects are <strong>linked at h</strong> if you can walk from one to the other over some of the objects, in steps of at most <M>h</M>. We show: when single linkage has done all joins up to the height <M>h</M>, two objects are in the same group exactly if they&rsquo;re linked at <M>h</M>.
          </p>
          <p>
            <strong>Together means linked.</strong> Go through the joins one by one. At the start, everyone is alone, and there&rsquo;s nothing to show. Suppose it holds for two groups, and now they&rsquo;re joined at a height of at most <M>h</M>. Then some <M>a</M> in the first and some <M>b</M> in the second are at most <M>h</M> apart. To
            get from any member of the first to any member of the second, walk to <M>a</M> inside the first group, step over to <M>b</M>, and walk on inside the second. All steps are at most <M>h</M>.
          </p>
          <p>
            <strong>Linked means together.</strong> Suppose that two objects are linked at <M>h</M>, but lie in different groups. Then somewhere on the walk there&rsquo;s a step from one group into another. That step is at most <M>h</M> long, so those two groups are at most <M>h</M> apart. But then there&rsquo;s still a join to be done up to the
            height <M>h</M>, a contradiction.
          </p>
          <p>
            So the groups at the height <M>h</M> don&rsquo;t depend on the order in which equal distances are treated. And the height at which two objects meet has a clear meaning: <strong>among all walks from one to the other, it&rsquo;s the smallest possible longest step</strong>.
          </p>
          <p>
            <strong>And the shortest tree?</strong> Kruskal&rsquo;s method takes the edges from short to long and keeps an edge if its ends aren&rsquo;t connected yet. After all edges up to <M>h</M>, the connected pieces are again exactly the objects that are linked at <M>h</M>. The same pieces at every height means the same joins, at the same
            heights.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Asking what a method really uses. Single linkage needs only the gaps, complete linkage only the order of the distances, a drawing only who&rsquo;s joined with whom. What isn&rsquo;t used can&rsquo;t change the answer.</p>
        <Practice accent={AQUA} problems={LINKAGE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/k-means/vs-dbscan-gmm-hierarchical", label: "k-means vs DBSCAN, GMM, hierarchical" }}
          next={{ href: "/learn/k-means/k-medoids", label: "k-medoids (PAM)" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: splitting from the top with two centres at a time is <Link href="/learn/k-means/bisecting-k-means" style={link}>bisecting k-means</Link>. And whether any groups are real at all is a question of{" "}
          <Link href="/learn/k-means/cluster-stability" style={link}>stability</Link>.
        </p>
      </div>
    </article>
  );
}

const codeLink = `def all_distances(a, b):
    "from every number in a to every number in b"
    distances = []
    for x in a:
        for y in b:
            distances.append(abs(x - y))
    return distances

def single(a, b):
    return min(all_distances(a, b))

def complete(a, b):
    return max(all_distances(a, b))

def average(a, b):
    distances = all_distances(a, b)
    return sum(distances) / len(distances)

def cluster(numbers, apart):
    groups = [[x] for x in numbers]
    while len(groups) > 1:
        # look for the two groups that are nearest
        best = None
        for i in range(len(groups)):
            for j in range(i + 1, len(groups)):
                height = apart(groups[i], groups[j])
                if best is None or height < best[0]:
                    best = (height, i, j)
        height, i, j = best
        # join them
        joined = sorted(groups[i] + groups[j])
        print("    height", height, joined)
        groups = [g for k, g in enumerate(groups) if k != i and k != j]
        groups.append(joined)

for apart in [single, complete, average]:
    print(apart.__name__)
    cluster([1, 3, 6, 10, 18], apart)`;

const outLink = `single
    height 2 [1, 3]
    height 3 [1, 3, 6]
    height 4 [1, 3, 6, 10]
    height 8 [1, 3, 6, 10, 18]
complete
    height 2 [1, 3]
    height 4 [6, 10]
    height 9 [1, 3, 6, 10]
    height 17 [1, 3, 6, 10, 18]
average
    height 2.0 [1, 3]
    height 4.0 [6, 10]
    height 6.0 [1, 3, 6, 10]
    height 13.0 [1, 3, 6, 10, 18]`;
