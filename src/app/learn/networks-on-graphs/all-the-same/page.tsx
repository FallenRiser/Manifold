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
import { AllAlikeLab } from "@/components/labs/AllAlikeLab";

export const metadata = {
  title: "Everyone ends up the same — Manifold",
  description:
    "Oversmoothing: why repeated averaging pulls all nodes of an island to the same point, shown on the karate club and measured on forum posts with 1 to 32 layers, with and without shortcuts, and what helps.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type D = { right: number; starts: number[]; "difference between friends": number };
const Q = facts.depth as unknown as { rounds: number[]; plain: D[]; "with shortcuts": D[]; "only averaging": { rounds: number[]; right: number[] }; club: number[] };
const codeSame = `import numpy as np

A = np.eye(6)
for a, b in [(0, 1), (1, 2), (0, 2), (2, 3), (3, 4), (4, 5), (3, 5)]: A[a, b] = A[b, a] = 1      # two triangles and a bridge
M = A / A.sum(axis=1, keepdims=True)
x = np.array([1.0, 0, 0, 0, 0, 0])                          # only node 0 has something

for k in [0, 1, 2, 5, 20, 60]:
    print(f"after {k:2} rounds:", (np.linalg.matrix_power(M, k) @ x).round(3))
friends = A.sum(axis=1)
print("friends / all friends of node 0:", round(friends[0] / friends.sum(), 3))
lam = np.sort(np.abs(np.linalg.eigvals(M)))[::-1]
print("largest eigenvalues:", lam[:3].round(3), " so differences shrink by", round(lam[1], 3), "per round")`;
const outSame = `after  0 rounds: [1. 0. 0. 0. 0. 0.]
after  1 rounds: [0.333 0.333 0.25  0.    0.    0.   ]
after  2 rounds: [0.306 0.306 0.229 0.062 0.    0.   ]
after  5 rounds: [0.246 0.246 0.206 0.094 0.054 0.054]
after 20 rounds: [0.16  0.16  0.156 0.144 0.14  0.14 ]
after 60 rounds: [0.15 0.15 0.15 0.15 0.15 0.15]
friends / all friends of node 0: 0.15
largest eigenvalues: [1.    0.86  0.194]  so differences shrink by 0.86 per round`;

export default function AllTheSamePage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Everyone ends up the same</>}
        intro={<>One round is good, two are better. So let&rsquo;s take twenty! In other networks, depth was the recipe for success. Here, it&rsquo;s a recipe for porridge.</>}
      />

      <div className="lesson">
        <h2>The mean of the mean of the mean</h2>
        <p>
          In each round, everybody moves a little towards their friends. After two rounds, that&rsquo;s useful: chance evens out, and groups become visible. But if you go on, the groups move towards <em>each other</em> as well, over the few bridges between them. In the end, everybody stands in the same place. This is called <strong>oversmoothing</strong>.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The 34 people in the club start at random places in the plane. How large is the mean distance between two of them after 8 rounds of averaging?</>}
          options={["About half of the start", "About a quarter", "Under 15%"]}
          nudge="Locked in. The lab measures it after each round."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Turn up the rounds slowly and stop where the two colours are separated best. After how many rounds is that? Then go on to 30. Set &ldquo;how much of the start each one keeps&rdquo; to 10%: what does that change at the end?</>}
          insight={<>After 8 rounds, the mean distance is down to 7.5%, after 30 to 0.6%. The surprising thing: the <em>order</em> survives for a long time. After 5 rounds, 33 of the 34 stand closer to the middle of their own later side, and that out of pure chance and friendships. But the differences get so tiny that a network can hardly work with them. If everybody keeps 10% of their start, the distance stops at about 18%, however long you go on.</>}
        >
          <AllAlikeLab />
        </LabFrame>

        <h2>Where does everybody end up?</h2>
        <CodeBlock setup={""} fromScratch={codeSame} />
        <CodeOutput>{outSame}</CodeOutput>
        <p>
          The end can be worked out. On an island, everybody ends up at the <strong>same</strong> number: the mean of the starting values, weighted by the number of friends. What&rsquo;s left has nothing to do with <em>where</em> you are. How fast it goes is given by the second-largest <Link href="/learn/math-foundations/eigenvectors" style={link}>eigenvalue</Link>: the more bridges, the faster.
        </p>
        <Proof color={CORAL} title="why only one number is left">
          <p>Write M for &ldquo;mean over me and my friends&rdquo;. Its rows add up to 1, so <M>{String.raw`M\mathbf 1 = \mathbf 1`}</M>: whoever is equal stays equal, with the eigenvalue 1. On a connected graph in which everybody asks themselves as well, all other eigenvalues are smaller than 1 in size.</p>
          <p>Take a starting state apart into eigenvectors, <M>{String.raw`x = c_1\mathbf 1 + \sum_{k\ge 2} c_k v_k`}</M>. After n rounds:</p>
          <MathBlock>{String.raw`M^n x = c_1\mathbf 1 + \sum_{k\ge2} c_k\lambda_k^n v_k \;\longrightarrow\; c_1\mathbf 1`}</MathBlock>
          <p>All the differences are in the second part, and it disappears like <M>{String.raw`|\lambda_2|^n`}</M>.</p>
        </Proof>

        <h2>Measured on the posts</h2>
        <Facts
          head={["Layers", "GCN: right", "with shortcuts: right", "GCN: difference between friends", "with shortcuts"]}
          nums={[1, 2, 3, 4]}
          rows={Q.rounds.map((k, i) => [String(k), share(Q.plain[i].right), share(Q["with shortcuts"][i].right), Q.plain[i]["difference between friends"].toFixed(2), Q["with shortcuts"][i]["difference between friends"].toFixed(2)])}
        />
        <p>
          Two different failures hide in this table. Without shortcuts, the network breaks at 8 layers: {share(Q.plain[3].right)}, and one of the three starts ended at {share(Math.min(...Q.plain[3].starts))}. From 16 layers on, all of them are at about 6%, which is no better than guessing among 20 groups. But the friends haven&rsquo;t become alike. Their difference grows again, to {Q.plain[4]["difference between friends"].toFixed(1)}. So that isn&rsquo;t over-smoothing. It&rsquo;s the old problem of deep networks: training doesn&rsquo;t find its way. With shortcuts, the differences do shrink, to {Q["with shortcuts"][5]["difference between friends"].toFixed(2)} at 32 layers, exactly the smoothing from the lab. And yet it stays between 60% and 70%. Either way, 2 layers are best.
        </p>
        <p>
          Only averaging the words, without any network in between, and a straight classifier at the end: {Q["only averaging"].rounds.map((k, i) => `${i ? ", " : ""}${share(Q["only averaging"].right[i])} after ${k}`).join("")} rounds. It never gets worse. The words of friends, and of their friends, keep adding something, and the straight classifier at the end copes with the small differences that are left. So in this graph, it&rsquo;s not the averaging that hurts deep networks, but training many layers in between.
        </p>

        <h2>What helps</h2>
        <ul>
          <li><strong>Few layers.</strong> Two or three are the rule on graphs, not 50. Mostly, friends of friends of friends have nothing more to say anyway.</li>
          <li><strong>Shortcuts</strong>, as in <Link href="/learn/convolutional-networks/residual" style={link}>residual networks</Link>, or a share of the start in each round.</li>
          <li><strong>Separate looking and thinking.</strong> You can stack many ordinary layers between two rounds. Then the network is deep, but it sees only two steps far.</li>
          <li><strong>Drop a few edges at random</strong> in each training step. That slows the spreading down.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your graph consists of 5,000 separate molecules. Does everybody still end up the same after many rounds?</>,
            options: ["Yes, all atoms of all molecules", "Within each molecule, yes, but different molecules stay different", "No, it can’t happen there"],
            answer: 1,
            explain: <>Averaging doesn&rsquo;t cross from island to island. If you only ask about whole molecules, that&rsquo;s less bad. If you ask about single atoms, it&rsquo;s fatal.</>,
          }]}
        />

        <Backlinks items={[{ label: "Eigenvectors", href: "/learn/math-foundations/eigenvectors" }, { label: "Skips and norms", href: "/learn/attention-and-transformers/skips-and-norms" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/walks-as-sentences", label: "Walks become sentences" }} next={{ href: "/learn/networks-on-graphs/news-from-far", label: "News from far away" }} />
    </article>
  );
}
