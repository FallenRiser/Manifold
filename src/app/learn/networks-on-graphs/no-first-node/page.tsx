import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { NodeOrderLab } from "@/components/labs/NodeOrderLab";

export const metadata = {
  title: "The order of the nodes breaks things — Manifold",
  description:
    "Permutation invariance and equivariance: why flattening an adjacency matrix into a plain network fails, how many ways there are to number the same graph, and which operations don't care about the order.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeOrder = `import numpy as np
from math import factorial

rng = np.random.default_rng(0)
A = np.array([[0, 1, 1, 0], [1, 0, 1, 0], [1, 1, 0, 1], [0, 0, 1, 0]], float)       # four people
x = np.array([[30.0], [20.0], [40.0], [50.0]])                                     # their ages

p = np.array([2, 0, 3, 1])                                                         # the same people, numbered differently
A2, x2 = A[p][:, p], x[p]

flat = rng.normal(size=(20, 3)) * 0.1
plain = lambda A, x: np.tanh(np.r_[A.flatten(), x.flatten() / 50] @ flat).round(3)
print("a plain network on the table:   ", plain(A, x), " numbered differently:", plain(A2, x2))

W = rng.normal(size=(1, 3)) * 0.02
ask = lambda A, x: np.tanh((x + A @ x) @ W)                                        # everybody adds up their friends' ages
print("everybody asks, then the sum:   ", ask(A, x).sum(axis=0).round(3), " numbered differently:", ask(A2, x2).sum(axis=0).round(3))
print("single people move along:       ", np.allclose(ask(A, x)[p], ask(A2, x2)))
for n in [4, 10, 34]:
    print(f"{n:2} people can be numbered in {factorial(n):.2g} ways")`;
const outOrder = `a plain network on the table:    [ 0.161  0.177 -0.145]  numbered differently: [ 0.063 -0.141  0.12 ]
everybody asks, then the sum:    [-2.808 -3.909  3.988]  numbered differently: [-2.808 -3.909  3.988]
single people move along:        True
 4 people can be numbered in 24 ways
10 people can be numbered in 3.6e+06 ways
34 people can be numbered in 3e+38 ways`;

export default function NoFirstNodePage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>The order of the nodes breaks things</>}
        intro={<>Who&rsquo;s the first person in a circle of friends? Nobody. But as soon as you write the friendships into a table, somebody has to be.</>}
      />

      <div className="lesson">
        <h2>A table for the friendships</h2>
        <p>
          The usual way of writing down a graph is the <strong>adjacency matrix</strong> A: a row and a column for each node, and a 1 wherever two are connected. That looks like something you could feed to a network. Write the rows one after the other, add the ages, and off you go.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You number the same six people differently. How does the output of a plain network that reads the table change?</>}
          options={["Not at all, since they’re the same people", "Completely, because the 1s are now in other places", "Only a little"]}
          nudge="Locked in. The lab renumbers them for you."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Number them differently a few times. Look at the drawing, then at the table, then at the two tiles. Which of the two networks would have to learn 720 different versions of the same circle of friends?</>}
          insight={<>The drawing always stays the same, the table never does. A plain network has a separate weight for &ldquo;row 2, column 5&rdquo;, but which two people that is depends on chance. Whoever asks friends and adds up doesn&rsquo;t need any numbering at all.</>}
        >
          <NodeOrderLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeOrder} />
        <CodeOutput>{outOrder}</CodeOutput>
        <p>For 34 people, there are more numberings than the network could ever see. And there&rsquo;s a second trouble: the table has a fixed size. Tomorrow a 35th person joins, and the network no longer fits.</p>

        <h2>Two kinds of &ldquo;doesn&rsquo;t matter&rdquo;</h2>
        <p>Let P be a renumbering. Then we demand one of two things, depending on the question:</p>
        <MathBlock>{String.raw`\underbrace{f(PAP^{\top}, PX) = f(A, X)}_{\text{one answer for the whole graph}} \qquad\qquad \underbrace{F(PAP^{\top}, PX) = P\,F(A, X)}_{\text{one answer for each node}}`}</MathBlock>
        <p>
          On the left: if you ask something about the <em>whole</em> graph, the answer mustn&rsquo;t change (&ldquo;invariant&rdquo;). On the right: if you ask something about each <em>node</em>, the answers must move along with the nodes (&ldquo;equivariant&rdquo;). Ada&rsquo;s answer stays Ada&rsquo;s, even if she&rsquo;s now no. 4.
        </p>
        <p>You know something like this from pictures: with a <Link href="/learn/convolutional-networks/where-things-are" style={link}>convolution</Link>, the map moves along when the picture moves. The principle is the same. Build into the network what you know for certain, and it doesn&rsquo;t have to learn it.</p>

        <h2>What&rsquo;s allowed</h2>
        <Facts
          head={["Doesn’t care about order", "Cares about order"]}
          rows={[["sum", "“the first neighbour”"], ["mean", "a separate weight for each neighbour’s number"], ["the largest", "writing them one after another"], ["attention without places", "a recurrent network over the neighbours"]]}
        />
        <p>From these few permitted parts, everything on the next pages is built.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your colleague sorts the nodes by their number of friends before writing the table. Is the trouble gone?</>,
            options: ["Yes, now the order is unique", "Not really: many have equally many friends, and one additional friendship can shift the whole order", "Yes, if you sort by name as well"],
            answer: 1,
            explain: <>In the club, there are eleven people with exactly two friends. And a small change in the graph would make a large change in the table. A good network should behave the other way round.</>,
          }]}
        />

        <Backlinks items={[{ label: "Attention has no order", href: "/learn/attention-and-transformers/no-order" }, { label: "Does it ignore where things are?", href: "/learn/convolutional-networks/where-things-are" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/who-matters", label: "Who matters?" }} next={{ href: "/learn/networks-on-graphs/asking-neighbours", label: "Asking your neighbours" }} />
    </article>
  );
}
