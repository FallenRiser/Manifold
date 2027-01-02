import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/graphFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FairShareLab } from "@/components/labs/FairShareLab";

export const metadata = {
  title: "Averaging fairly (GCN) — Manifold",
  description:
    "The graph convolutional network: add yourself as a neighbour, divide by the roots of both numbers of friends, multiply by weights, bend. Why this division, the whole forward pass in five lines, and what it gives on 9,725 forum posts.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.posts as unknown as { posts: number; answers: number; right: Record<string, { mean: number; starts: number[] }> };
const codeGcn = `import numpy as np

A = np.array([[0, 1, 1, 1, 1], [1, 0, 1, 0, 0], [1, 1, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0]], float)      # node 0 is the star
A_hat = A + np.eye(5)                                       # everybody is their own friend as well
d = A_hat.sum(axis=1)
fair = A_hat / np.sqrt(np.outer(d, d))                      # divided by the roots of both numbers
print("friends, self included:", d.astype(int))
print(fair.round(2))

x = np.ones((5, 1))
for name, M in [("sum", A_hat), ("mean", A_hat / d[:, None]), ("fair", fair)]:
    h = x.copy()
    for _ in range(10): h = M @ h
    print(f"{name:5} after 10 rounds of 1s: {h.ravel().round(2)}")

rng = np.random.default_rng(0)
W = rng.normal(size=(1, 4))
h = np.maximum(0, fair @ x @ W)                             # one complete GCN layer
print("one layer turns", x.shape, "into", h.shape)`;
const outGcn = `friends, self included: [5 3 3 2 2]
[[0.2  0.26 0.26 0.32 0.32]
 [0.26 0.33 0.33 0.   0.  ]
 [0.26 0.33 0.33 0.   0.  ]
 [0.32 0.   0.   0.5  0.  ]
 [0.32 0.   0.   0.   0.5 ]]
sum   after 10 rounds of 1s: [235567. 175403. 175403. 100551. 100551.]
mean  after 10 rounds of 1s: [1. 1. 1. 1. 1.]
fair  after 10 rounds of 1s: [1.27 0.98 0.98 0.8  0.8 ]
one layer turns (5, 1) into (5, 4)`;

export default function AveragingFairlyPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>Averaging fairly (GCN)</>}
        intro={<>A celebrity with ten million followers and your best friend both send you a message. Should they count the same?</>}
      />

      <div className="lesson">
        <h2>Three questions about dividing</h2>
        <p>
          If you simply <strong>add up</strong>, then whoever has a thousand friends gets a thousand times as much. After a few layers, the numbers explode. If you take the <strong>mean</strong>, everybody stays calm. But the mean treats all senders alike, the quiet friend and the star.
        </p>
        <p>
          The most widely used recipe divides <strong>twice, each time by a root</strong>: once by the root of my own number of friends, once by that of the sender. Whoever talks to everybody is heard a little more quietly by each one.
        </p>
        <MathBlock>{String.raw`h_i^{\text{new}} = \sigma\!\left(\sum_{j \in N(i)\cup\{i\}} \frac{h_j}{\sqrt{d_i\,d_j}}\;W\right) \qquad\qquad H^{\text{new}} = \sigma\big(\hat D^{-1/2}\hat A\,\hat D^{-1/2} H\,W\big)`}</MathBlock>
        <p>
          On the right is the same in one line for everybody at once. &Acirc; is the table with ones on the diagonal, because everybody counts as their own friend, and D&#770; holds the numbers of friends, self included. That&rsquo;s the <strong>graph convolutional network</strong>, GCN for short.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The star has 40 friends, the fan has 2. The fan also has an old friend with only one friend. How loudly does the fan hear the star, compared with the old friend?</>}
          options={["Equally loudly", "About four to five times more quietly", "Louder, because the star is more important"]}
          nudge="Locked in. Choose “by the roots of both” in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Set the star to 40 friends and go through the three ways of dividing. How much arrives at the star each time? Then look at the last tile: how loudly does the fan hear the star, and how loudly the old friend?</>}
          insight={<>With 40 friends, the star collects 41 if you add up, and always 1 with the mean. Divided fairly, it&rsquo;s 4.4. The fan hears the star with a weight of 0.09 and the old friend with 0.41. That&rsquo;s sensible: that somebody follows a star says little about them. That they have the same quiet friend says a lot.</>}
        >
          <FairShareLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeGcn} />
        <CodeOutput>{outGcn}</CodeOutput>
        <p>After ten rounds, the sum has become huge. The mean and the fair division stay where they are.</p>

        <Proof color={CORAL} title="why it can’t explode">
          <p>Write <M>{String.raw`S = \hat D^{-1/2}\hat A\hat D^{-1/2}`}</M>. It&rsquo;s symmetric, so it has real eigenvalues. For any vector v, substitute <M>{String.raw`u = \hat D^{-1/2}v`}</M>:</p>
          <MathBlock>{String.raw`v^{\top}(I - S)\,v = \sum_i d_i u_i^2 - \sum_{i,j}\hat A_{ij}u_iu_j = \tfrac12\sum_{i,j}\hat A_{ij}(u_i - u_j)^2 \;\ge\; 0`}</MathBlock>
          <p>So no eigenvalue of S is larger than 1, and with a plus in place of the minus, you see in the same way that none lies below &minus;1. However often you multiply by S, no vector gets longer.</p>
        </Proof>

        <h2>9,725 posts from old forums</h2>
        <p>
          From here on, there&rsquo;s a larger graph. In the 1990s, people wrote to newsgroups about space, hockey, motorbikes, religion. {big(Q.posts)} of these posts answer another one or are answered, and that gives {big(Q.answers)} edges. Each post has its words as 128 numbers. The question: which of the 20 groups does it belong to? Labels are known for only 10 posts per group.
        </p>
        <Facts
          head={["", "Right, mean of five splits"]}
          nums={[1]}
          rows={[["only the words, a small network", share(Q.right["words only, network"].mean)], ["GCN with two layers", share(Q.right.gcn.mean)]]}
        />
        <p>
          The links are worth {Math.round((Q.right.gcn.mean - Q.right["words only, network"].mean) * 100)} points. An answer to a post about hockey is nearly always about hockey, and two or three short texts together say more than one. Whether it takes a network for that is another question. It&rsquo;s asked on <Link href={`${R}/simple-rivals`} style={link}>Against simple rivals</Link>, and the answer isn&rsquo;t flattering.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Two people are friends. One has 3 friends, the other one 8. With what weight does each hear the other one in a GCN (self included in the count)?</>,
            options: ["1/4 and 1/9", "Both with 1/6", "1/24"],
            answer: 1,
            explain: <>&radic;(4 &middot; 9) = 6, so 1/6 in both directions. The table is symmetric. With the mean, it would be 1/4 in one direction and 1/9 in the other.</>,
          }]}
        />

        <Backlinks items={[{ label: "Eigenvalues", href: "/learn/math-foundations/eigenvectors" }, { label: "Xavier: why roots turn up", href: "/learn/initialisation-and-normalisation/xavier" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/one-round-by-hand", label: "One round by hand" }} next={{ href: "/learn/networks-on-graphs/asking-a-few", label: "Asking only a few" }} />
    </article>
  );
}
