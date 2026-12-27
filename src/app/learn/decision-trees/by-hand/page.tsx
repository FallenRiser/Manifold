import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TreeDraw } from "@/components/drawings";
import { TreeCutLab } from "@/components/labs/TreeCutLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { TREE_PROBLEMS } from "@/content/learning/trees";

export const metadata = {
  title: "Decision trees by hand — Manifold",
  description:
    "Which question should a tree ask first? Work it out on paper: error, Gini and entropy, information gain and gain ratio, cuts of a number, how large a tree gets, when to cut it back, and trees that predict numbers. A lab, four worked examples and a graded problem set.",
};

const GREEN = "var(--c-trees)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const MIXES: [string, string, string, string][] = [
  ["all one class", "0", "0", "0"],
  ["3 to 1", r`\tfrac14`, r`\tfrac38`, "0.811"],
  ["2 to 1", r`\tfrac13`, r`\tfrac49`, "0.918"],
  ["1 to 1", r`\tfrac12`, r`\tfrac12`, "1"],
  ["three classes, 1 to 1 to 1", r`\tfrac23`, r`\tfrac23`, "1.585"],
];

/** mistakes if the tree stopped at this node, for the fourth worked example */
const WRONG: Record<string, number> = { R: 15, a: 4, b: 7, c: 3, "1": 1, "2": 1, "3": 1, "4": 1, "5": 1 };

export default function TreesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Trees & ensembles", "Core idea"]}
        title={<>Decision trees by hand</>}
        intro={<>Twenty guests, and half of them will order dessert. You may ask each one a single yes-or-no question before the kitchen starts baking. &ldquo;Are you hungry?&rdquo; or &ldquo;Did you come by car?&rdquo; Which one is worth more?</>}
      />

      <div className="lesson">
        <h2>How mixed is a group?</h2>
        <p>
          A good question splits a mixed group into purer ones. So first you need a number for &ldquo;mixed&rdquo;. Let <M>{r`p_1, p_2, \dots`}</M> be the shares of the classes in the group. There are three usual numbers:
        </p>
        <ul>
          <li><strong>Error:</strong> <M>{r`1 - \max p_k`}</M>. The share that you get wrong if you say the most frequent class for everybody.</li>
          <li><strong>Gini impurity:</strong> <M>{r`1 - \sum p_k^2`}</M>. Draw two rows, with putting back. That&rsquo;s the chance that they have different labels. For two classes it&rsquo;s <M>{r`2p(1 - p)`}</M>.</li>
          <li><strong>Entropy:</strong> <M>{r`\sum p_k\log_2\tfrac1{p_k}`}</M>. The number of yes-or-no questions you need for a label, on average, if you ask cleverly.</li>
        </ul>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5 }}>
            <thead><tr>{["the group", "error", "Gini", "entropy"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{MIXES.map(([g, ...v]) => <tr key={g}><td style={cell}>{g}</td>{v.map((x, i) => <td key={i} style={cell}><M>{x}</M></td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          All three are 0 for a pure group, and largest when all classes are equally frequent. With <M>K</M> classes the largest values are <M>{r`1 - \tfrac1K`}</M>, again <M>{r`1 - \tfrac1K`}</M>, and <M>{r`\log_2 K`}</M>.
        </p>

        <h2>What a question is worth</h2>
        <p>
          Ask it, and look at the groups you get. Average their impurities, and give each group the weight that its size deserves. What the average has lost is the value of the question. With entropy it&rsquo;s called <strong>information gain</strong>:
        </p>
        <MathBlock>{r`\text{gain} = \text{impurity before} - \sum_{\text{groups}}\frac{\text{size of the group}}{\text{all rows}} \cdot \text{impurity of the group}.`}</MathBlock>
        <p>
          The twenty guests, 10 for dessert and 10 not, have a Gini impurity of 0.5. Suppose that hunger splits them into 8 to 2 and 2 to 8. Each side has <M>{r`2 \cdot 0.8 \cdot 0.2 = 0.32`}</M>, so the gain is 0.18. If the car splits them into 5 to 5 twice, it gains nothing, and you
          needn&rsquo;t ask.
        </p>
        <p>
          That&rsquo;s the whole method: try every possible question, take the one with the largest gain, and do the same again inside each group.
        </p>

        <PredictPrompt
          accent={GREEN}
          prompt={<>Twelve rows stand on a line, each blue or orange. You look for the best single cut, by Gini. Where can it be?</>}
          options={["Always near the middle", "Only between two neighbours of different colours", "Anywhere, so you have to try all eleven", "Next to the first or the last row"]}
          nudge="Locked in. Change the colours in the lab, and watch where the lowest point goes."
        />

        <LabFrame
          accent={GREEN}
          tryThis={<>Move the cut and find the lowest point of each curve. For two of them it&rsquo;s the same single place, and the third one can&rsquo;t decide. Then tap rows to change them. Can you get the lowest Gini between two rows of the same colour?</>}
          insight={<>At 4.5 and at 6.5 a vote gets two rows wrong, so the error likes both. Gini and entropy prefer 4.5, because one side is completely settled there. And however you colour the rows, their best cut always lies where the colour changes. (Unless all rows are alike. Then there&rsquo;s nothing to gain.)</>}
        >
          <TreeCutLab />
        </LabFrame>

        <h2>Which questions are there?</h2>
        <ul>
          <li><strong>A number:</strong> &ldquo;is it at most <M>c</M>?&rdquo; With <M>v</M> different values there are <M>{r`v - 1`}</M> gaps to cut in, and only those between different labels can be the best. Usually you cut halfway.</li>
          <li><strong>A category with <M>v</M> values:</strong> one branch for each, or two groups. There are <M>{r`2^{v - 1} - 1`}</M> ways to make two groups.</li>
        </ul>
        <p>
          For numbers, only the order counts. Kilograms or grams, a price or its logarithm: the same groups can be cut off. So a tree needs no scaling. And each cut asks about one feature, so all borders run parallel to the axes.
        </p>

        <h2>Many branches look better than they are</h2>
        <p>
          Split by customer number, one branch for each customer. Every branch is pure, and the gain is as large as it can be. And it&rsquo;s worthless, because tomorrow&rsquo;s customer has a new number. The <strong>gain ratio</strong> charges for this. It divides the gain by the entropy of
          the <em>branch sizes</em>:
        </p>
        <MathBlock>{r`\text{gain ratio} = \frac{\text{information gain}}{\sum\frac{n_j}n\log_2\frac n{n_j}}.`}</MathBlock>
        <p>
          Two equal halves divide by 1, four equal quarters by 2, and <M>n</M> single rows by <M>{r`\log_2 n`}</M>. It isn&rsquo;t perfect: a very lopsided split has a tiny number below. So people use it only among questions with a decent gain. Or they allow only questions with two answers.
        </p>

        <h2>When to stop</h2>
        <p>
          With two answers to each question, a tree with <M>L</M> leaves contains exactly <M>{r`L - 1`}</M> questions, and one of depth <M>d</M> has at most <M>{r`2^d`}</M> leaves. Each further question can only lower the error on the training rows. If no two equal rows have different labels, you can go
          on until it&rsquo;s 0. By then, many leaves hold one or two odd rows, and new rows get worse answers. That&rsquo;s overfitting. There are two ways out:
        </p>
        <ul>
          <li><strong>Stop early:</strong> limit the depth, ask for a minimum number of rows in a leaf, or for a minimum gain. It&rsquo;s cheap, but a question may look useless and still open the way for a very good one.</li>
          <li><strong>Grow fully, then cut back</strong> (pruning). Replace a subtree by a single leaf if rows that were held out get no worse. Or put a price <M>{r`\alpha`}</M> on every leaf, and look for the tree with the smallest <M>{r`\text{mistakes} + \alpha \cdot \text{leaves}`}</M>.</li>
        </ul>
        <p>
          With a price, there&rsquo;s a simple rule for each inner node. Cutting off its subtree adds some mistakes and saves some leaves. It pays as soon as
        </p>
        <MathBlock>{r`\alpha \ \ge\ \frac{\text{mistakes as a leaf} - \text{mistakes of the subtree}}{\text{leaves of the subtree} - 1}.`}</MathBlock>
        <p>Cut where that number is smallest, work it out again for the nodes that are left, and go on until only the root remains. You choose <M>{r`\alpha`}</M> itself with held-out rows.</p>

        <Callout color={GREEN} title="The best question now isn't always the way to the best tree">
          <p style={{ marginBottom: 0 }}>
            A tree is greedy. It takes the best question at each place and never looks back. Let a label be yes if exactly one of two switches is on. Either switch alone leaves you at fifty-fifty, with a gain of 0. Both together tell you everything. A tree that stops when nothing is gained
            never finds out.
          </p>
        </Callout>

        <h2>If the target is a number</h2>
        <p>
          Then a leaf predicts the <strong>mean</strong> of its rows, and &ldquo;mixed&rdquo; is the sum of the squared distances from it. Cut where the two sums together are smallest. The drop has a handy form. For <M>{r`n_1`}</M> and <M>{r`n_2`}</M> rows with the means <M>{r`m_1`}</M> and <M>{r`m_2`}</M>, it&rsquo;s
        </p>
        <MathBlock>{r`\frac{n_1n_2}{n_1 + n_2}\,(m_1 - m_2)^2.`}</MathBlock>
        <p>
          So a good cut makes the means of the two sides very different, without leaving one side nearly empty. The prediction is a staircase, and like <Link href="/learn/k-nearest-neighbors/by-hand" style={link}>nearest neighbours</Link> it never leaves the range of the training targets.
        </p>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeTree} />
        <CodeOutput>{outTree}</CodeOutput>
        <p>
          The customer number has the largest gain, and by the ratio it&rsquo;s still ahead of the sky and the music. Only the day beats it. The tree below may ask about the three real columns, and it needs three questions to get all eight rows right.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={GREEN}
          verify="0.189, 0.3115"
          title="Even on both sides, or pure on one?"
          technique="weigh each group by its size"
          given={<>16 rows, 8 yes and 8 no. Question P gives two groups with 6 yes and 2 no, and 2 yes and 6 no. Question Q gives 4 yes and 0 no, and 4 yes and 8 no. What are the two information gains? (<M>{r`H(\tfrac14) = 0.811`}</M> and <M>{r`H(\tfrac13) = 0.918`}</M>.)</>}
          read={<>Two splits of the same group. Before, the entropy is 1.</>}
          plan={<>The entropy of each group, times its share of the 16 rows, and subtract from 1.</>}
          parts={[
            {
              title: <>Question P</>,
              steps: [
                { do: <>Before the question, half of the 16 rows are yes. So the entropy is 1.</> },
                { do: <>Both groups have 8 rows. In one, 2 of 8 are no, and in the other, 2 of 8 are yes. The entropy is the same for both.</>, math: r`H(\tfrac14) = 0.811` },
                { do: <>Weigh each group with its share of the rows.</>, math: r`\tfrac{8}{16} \cdot 0.811 + \tfrac{8}{16} \cdot 0.811 = 0.811` },
                { do: <>The gain is the entropy before minus the entropy after.</>, math: r`1 - 0.811 = 0.189` },
              ],
              so: <>0.189</>,
            },
            {
              title: <>Question Q</>,
              steps: [
                { do: <>The first group has 4 rows, all yes. Its entropy is 0.</> },
                { do: <>The second has 12 rows, and 4 of them are yes. That’s a third.</>, math: r`H(\tfrac13) = 0.918` },
                { do: <>Weigh both.</>, math: r`\tfrac{4}{16} \cdot 0 + \tfrac{12}{16} \cdot 0.918 = 0.6885` },
                { do: <>The gain:</>, math: r`1 - 0.6885 = 0.3115` },
              ],
              so: <>0.3115</>,
            },
          ]}
          answer={<>0.189 for P and 0.3115 for Q.</>}
          check={<>A vote gets 4 rows wrong after P, and also 4 after Q. The error can&rsquo;t tell them apart. Gini agrees with entropy: <M>{r`\tfrac38`}</M> against <M>{r`\tfrac34 \cdot \tfrac49 = \tfrac13`}</M>, so Q is better.</>}
          trap={<>Taking the plain average of the two entropies for Q, 0.459. The pure group is small, so it counts for only a quarter.</>}
        />

        <Worked
          n={2}
          accent={GREEN}
          verify="3, 4, 5/24"
          title="Where to cut a number"
          technique="only try the places where the label changes"
          given={<>Eight rows with one feature: 2 no, 3 no, 5 yes, 6 yes, 8 no, 9 yes, 11 yes, 12 yes. How many cuts are worth trying? Which one has the smallest weighted Gini impurity, and how large is that?</>}
          read={<>One feature, already sorted. A cut halfway between neighbours.</>}
          plan={<>Mark where the label changes, and count both sides only there.</>}
          parts={[
            {
              title: <>The cuts worth trying</>,
              steps: [
                { do: <>A cut between two rows with the same label is never the best. So look where the label changes.</>, math: r`2\,\text{no} \quad 3\,\text{no} \;\big|\; 5\,\text{yes} \quad 6\,\text{yes} \;\big|\; 8\,\text{no} \;\big|\; 9\,\text{yes} \quad 11\,\text{yes} \quad 12\,\text{yes}` },
                { do: <>Cut halfway between the neighbours: at 4, at 7 and at 8.5.</> },
              ],
              so: <>3 cuts</>,
            },
            {
              title: <>The best of them</>,
              steps: [
                { do: <>The Gini impurity of a group is <M>{r`2p(1 - p)`}</M>, where <M>{r`p`}</M> is the share of yes. Weigh both sides with their number of rows.</> },
                { do: <><strong>At 4.</strong> Left are 2 rows, all no: 0. Right are 6 rows with 5 yes.</>, math: r`\tfrac28 \cdot 0 + \tfrac68 \cdot 2 \cdot \tfrac56 \cdot \tfrac16 = \tfrac{5}{24} \approx 0.208` },
                { do: <><strong>At 7.</strong> Left are 4 rows with 2 yes. Right are 4 rows with 3 yes.</>, math: r`\tfrac48 \cdot 2 \cdot \tfrac12 \cdot \tfrac12 + \tfrac48 \cdot 2 \cdot \tfrac34 \cdot \tfrac14 = \tfrac{7}{16} \approx 0.438` },
                { do: <><strong>At 8.5.</strong> Left are 5 rows with 2 yes. Right are 3 rows, all yes: 0.</>, math: r`\tfrac58 \cdot 2 \cdot \tfrac25 \cdot \tfrac35 + \tfrac38 \cdot 0 = \tfrac{3}{10}` },
              ],
              so: <>The cut at 4, with <M>{r`\tfrac{5}{24}`}</M></>,
            },
          ]}
          answer={<>3 cuts. The best is at 4, with <M>{r`\tfrac5{24} \approx 0.21`}</M>.</>}
          check={<>Before the cut it&rsquo;s <M>{r`2 \cdot \tfrac58 \cdot \tfrac38 = \tfrac{15}{32} \approx 0.47`}</M>. A cut that&rsquo;s left out, such as 2.5, gives <M>{r`\tfrac78 \cdot \tfrac{20}{49} \approx 0.36`}</M>, worse than its neighbour at 4.</>}
          trap={<>Trying all seven gaps. It isn&rsquo;t wrong, but it takes twice as long.</>}
        />

        <Worked
          n={3}
          accent={GREEN}
          verify="1/3, 0.575"
          title="The customer number against a real feature"
          technique="divide the gain by the entropy of the branch sizes"
          given={<>Eight rows, 4 yes and 4 no. The customer number is different in every row. A real feature has two values: 3 rows, all yes, and 5 rows with 1 yes and 4 no. What are the gain ratios of the two? (<M>{r`H(\tfrac15) = 0.722`}</M> and <M>{r`H(\tfrac38) = 0.954`}</M>. Round to three decimals.)</>}
          read={<>Two gains, and two entropies of sizes.</>}
          plan={<>Gain first. Then forget the labels, and look only at how many rows each branch has.</>}
          parts={[
            {
              title: <>The customer number</>,
              steps: [
                { do: <>Before the split, half of the rows are yes: the entropy is 1. After it, every row stands alone, so every group is pure: 0.</>, math: r`\text{gain} = 1 - 0 = 1` },
                { do: <>For the ratio, divide by the entropy of the group sizes. There are 8 groups of the same size.</>, math: r`\log_2 8 = 3` },
                { do: <>Divide.</>, math: r`\frac13 \approx 0.333` },
              ],
              so: <><M>{r`\tfrac13`}</M></>,
            },
            {
              title: <>The real feature</>,
              steps: [
                { do: <>The group of 3 is pure. The group of 5 has 1 yes, so its entropy is <M>{r`H(\tfrac15) = 0.722`}</M>.</>, math: r`\text{gain} = 1 - \tfrac58 \cdot 0.722 = 1 - 0.451 = 0.549` },
                { do: <>The sizes are 3 and 5 of 8. Their entropy is <M>{r`H(\tfrac38) = 0.954`}</M>.</>, math: r`\frac{0.549}{0.954} \approx 0.575` },
              ],
              so: <>0.575. By the ratio, the real feature wins.</>,
            },
          ]}
          answer={<><M>{r`\tfrac13`}</M> for the number and 0.575 for the feature.</>}
          check={<>By gain alone, the number would have won, 1 against 0.549. The ratio puts them in the right order.</>}
          trap={<>Using the labels in the denominator. The 0.954 is about 3 rows here and 5 rows there, whatever they&rsquo;re called.</>}
        />

        <Worked
          n={4}
          accent={GREEN}
          verify="1, 3, 8, 4"
          title="Cutting a tree back"
          technique="the weakest link goes first"
          given={<>
            <p style={{ margin: "0 0 8px" }}>The number under each node says how many training rows would be wrong if the tree stopped there. The full tree has five leaves. Each leaf costs <M>{r`\alpha`}</M>, and each mistake costs 1. At which <M>{r`\alpha`}</M> does the first subtree go? How many leaves and how many mistakes does the best tree have
              at <M>{r`\alpha = 2.5`}</M>? From which <M>{r`\alpha`}</M> on is only the root left?</p>
            <TreeDraw t="R(a(1,2),b(3,c(4,5)))" sub={(v) => WRONG[v]} label="a tree: R has a and b, a has the leaves 1 and 2, b has the leaf 3 and c, c has the leaves 4 and 5; mistakes as a leaf: R 15, a 4, b 7, c 3, each leaf 1" accent={GREEN} max={330} />
          </>}
          read={<>Three subtrees and the root, and for each one a price at which it&rsquo;s no longer worth it.</>}
          plan={<>For each inner node: extra mistakes, divided by the leaves saved. Cut the smallest, and work it out again.</>}
          parts={[
            {
              title: <>The first cut</>,
              steps: [
                { do: <>For every inner node, ask: how many more mistakes would you make if the tree stopped there, for each leaf that you save? That’s the price at which the subtree goes.</> },
                { do: <>Every leaf of the full tree makes 1 mistake.</>, math: r`\begin{aligned}c:&\quad \text{as a leaf } 3, \text{ below it } 2 \text{ leaves with } 2 \;\Rightarrow\; \frac{3 - 2}{2 - 1} = 1\\ a:&\quad \text{as a leaf } 4, \text{ below it } 2 \text{ leaves with } 2 \;\Rightarrow\; \frac{4 - 2}{2 - 1} = 2\\ b:&\quad \text{as a leaf } 7, \text{ below it } 3 \text{ leaves with } 3 \;\Rightarrow\; \frac{7 - 3}{3 - 1} = 2\\ R:&\quad \text{as a leaf } 15, \text{ below it } 5 \text{ leaves with } 5 \;\Rightarrow\; \frac{15 - 5}{5 - 1} = 2.5\end{aligned}` },
                { do: <>The smallest price is that of c.</> },
              ],
              so: <><M>{r`\alpha = 1`}</M></>,
            },
            {
              title: <>The best tree at 2.5</>,
              steps: [
                { do: <>c is a leaf now, with 3 mistakes. So the tree has 4 leaves with <M>{r`1 + 1 + 1 + 3 = 6`}</M> mistakes. Work out the prices again.</>, math: r`\begin{aligned}a:&\quad \frac{4 - 2}{2 - 1} = 2\\ b:&\quad \frac{7 - 4}{2 - 1} = 3\\ R:&\quad \frac{15 - 6}{4 - 1} = 3\end{aligned}` },
                { do: <>The next one is a, at 2. Then a is a leaf with 4 mistakes. The leaves are a, 3 and c.</>, math: r`4 + 1 + 3 = 8` },
                { do: <>Its next price would be</>, math: r`b: \; \frac{7 - 4}{1} = 3, \qquad R: \; \frac{15 - 8}{2} = 3.5`, why: <>So this tree is the best one from 2 to 3, and 2.5 lies in between.</> },
              ],
              so: <>3 leaves with 8 mistakes</>,
            },
            {
              title: <>Only the root is left</>,
              steps: [
                { do: <>At 3, b goes too. The leaves are a and b, with <M>{r`4 + 7 = 11`}</M> mistakes.</>, math: r`R: \; \frac{15 - 11}{2 - 1} = 4` },
              ],
              so: <>From <M>{r`\alpha = 4`}</M> on</>,
            },
          ]}
          answer={<>The first cut is at 1. At 2.5 there are 3 leaves with 8 mistakes, and from 4 on only the root is left.</>}
          check={<>Compare the costs at 2.5: five leaves <M>{r`5 + 12.5 = 17.5`}</M>, four <M>{r`6 + 10 = 16`}</M>, three <M>{r`8 + 7.5 = 15.5`}</M>, two <M>{r`11 + 5 = 16`}</M>, one 17.5. Three is cheapest.</>}
          trap={<>Reading the first line only, and cutting a and b both at 2. Once c is gone, b is a different subtree, and its price has changed.</>}
        />

        <Proof title="why a split never makes a group more mixed" color={GREEN}>
          <p>
            We show it for Gini, and find out how much is gained. Let group <M>i</M> hold the share <M>{r`w_i`}</M> of the rows, and let <M>{r`p_{ik}`}</M> be the share of class <M>k</M> inside it. Together the groups are the old one, so the old share of class <M>k</M> is the weighted mean{" "}
            <M>{r`p_k = \sum_i w_ip_{ik}`}</M>.
          </p>
          <p>Gini is 1 minus a sum of squares. The ones cancel, and the gain is</p>
          <MathBlock>{r`\left(1 - \sum_k p_k^2\right) - \sum_i w_i\left(1 - \sum_k p_{ik}^2\right) = \sum_k\left(\sum_i w_ip_{ik}^2 - p_k^2\right).`}</MathBlock>
          <p>
            Look at one class <M>k</M>. In the bracket stands the mean of the squares minus the square of the mean. That&rsquo;s a <Link href="/learn/math-foundations/expectation-and-variance" style={link}>variance</Link>:
          </p>
          <MathBlock>{r`\sum_i w_ip_{ik}^2 - p_k^2 = \sum_i w_i(p_{ik} - p_k)^2 \ \ge\ 0.`}</MathBlock>
          <p>
            So the gain is never negative. And you see what it measures: <strong>how far the shares inside the groups lie from the shares of the whole</strong>. It&rsquo;s 0 only if every group has the same shares as before.
          </p>
          <p>
            <strong>Entropy.</strong> The function <M>{r`x\log_2\tfrac1x`}</M> bends downwards everywhere: its second derivative is <M>{r`-\tfrac1{x\ln 2}`}</M>. For such a function, the value at a mean is at least the mean of the values. Use that for each class and add up, and you have the same result, again with
            equality only for equal shares.
          </p>
          <p>
            <strong>The error</strong> also never rises, but it often doesn&rsquo;t fall either. <M>{r`\max p_k`}</M> isn&rsquo;t bent, it&rsquo;s made of straight pieces. As long as the same class wins in every group, the gain is exactly 0, however different the shares have become.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing what a question can and can&rsquo;t change. Does the winner stay the same? Is anything still open after the answer? Often you know the gain before you&rsquo;ve calculated an entropy.</p>
        <Practice accent={GREEN} problems={TREE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/decision-trees/cost-complexity-pruning", label: "Cost-complexity pruning" }}
          next={{ href: "/learn/decision-trees/the-algorithm-family", label: "The algorithm family: ID3, C4.5, CHAID" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: one tree changes a lot when a few rows change. Let hundreds of them vote, and you get a <Link href="/learn/random-forests" style={link}>random forest</Link>. Let each one repair the mistakes of the last, and it&rsquo;s{" "}
          <Link href="/learn/boosting" style={link}>boosting</Link>.
        </p>
      </div>
    </article>
  );
}

const codeTree = `from math import log2

columns = ["sky", "day", "music", "number"]
rows = [("sun",  "work", "yes", 1, "no"),             # the last entry is the label
        ("sun",  "work", "no",  2, "no"),
        ("sun",  "free", "no",  3, "yes"),
        ("rain", "free", "no",  4, "yes"),
        ("rain", "free", "yes", 5, "yes"),
        ("rain", "work", "no",  6, "no"),
        ("sun",  "free", "no",  7, "yes"),
        ("rain", "work", "yes", 8, "yes")]

def entropy(values):
    total = 0
    for v in set(values):
        share = values.count(v) / len(values)
        total = total + share * log2(1 / share)
    return total

def split(rows, column):
    "one group of rows for each value in the column"
    groups = {}
    for row in rows:
        groups.setdefault(row[column], []).append(row)
    return groups

def gain(rows, column):
    "entropy before the question, minus the average entropy after it"
    before = entropy([row[-1] for row in rows])
    after = 0
    for group in split(rows, column).values():
        share = len(group) / len(rows)
        after = after + share * entropy([row[-1] for row in group])
    return before - after

for column in range(4):
    size = entropy([row[column] for row in rows])     # large for many small groups
    g = gain(rows, column)
    print(columns[column], "  gain", round(g, 3), "  ratio", round(g / size, 3))

def grow(rows, allowed, depth):
    labels = [row[-1] for row in rows]
    if len(set(labels)) == 1 or not allowed:
        winner = max(sorted(labels), key=labels.count)
        print("   " * depth + "->", winner, "for", len(rows))
        return
    best = allowed[0]
    for column in allowed:
        if gain(rows, column) > gain(rows, best):
            best = column
    others = [column for column in allowed if column != best]
    groups = split(rows, best)
    for value in sorted(groups):
        print("   " * depth + columns[best], "=", value)
        grow(groups[value], others, depth + 1)

grow(rows, [0, 1, 2], 0)`;

const outTree = `sky   gain 0.049   ratio 0.049
day   gain 0.549   ratio 0.549
music   gain 0.003   ratio 0.003
number   gain 0.954   ratio 0.318
day = free
   -> yes for 4
day = work
   sky = rain
      music = no
         -> no for 1
      music = yes
         -> yes for 1
   sky = sun
      -> no for 2`;
