import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/graphFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OwnWeightLab } from "@/components/labs/OwnWeightLab";

export const metadata = {
  title: "Weighing neighbours (attention) — Manifold",
  description:
    "Graph attention networks: a learned score for each pair of neighbours, a softmax over the friends, several heads. Tested on forum posts with made-up links added, against plain averaging.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type W = { "made-up per real": number[]; gcn: number[]; sage: number[]; gat: number[]; "friends only": number[]; "look at real against made-up": (number | null)[] };
const Q = facts.wrong as unknown as W;
const codeGat = `import numpy as np

rng = np.random.default_rng(3)
h = rng.normal(size=(5, 4)) * 0.4                                # five nodes, four numbers each
friends = {0: [0, 1, 2, 3], 4: [4, 1]}                           # whom does each one ask? (themselves included)
W = rng.normal(size=(4, 3))
a_me, a_them = rng.normal(size=3), rng.normal(size=3)            # a small network that judges a pair

z = h @ W
for i, who in friends.items():
    raw = np.array([z[i] @ a_me + z[j] @ a_them for j in who])
    score = np.where(raw > 0, raw, 0.2 * raw)                    # a bend that also lets a little of the negative through
    look = np.exp(score - score.max()); look /= look.sum()       # softmax, only over the friends
    print(f"node {i} asks {who}: weights {look.round(2)}, becomes {(look @ z[who]).round(2)}")`;
const outGat = `node 0 asks [0, 1, 2, 3]: weights [0.02 0.04 0.9  0.04], becomes [-0.67 -0.58  0.49]
node 4 asks [4, 1]: weights [0.63 0.37], becomes [-0.16  0.19  0.02]`;

export default function WeighingNeighboursPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>Weighing neighbours (attention)</>}
        intro={<>Not every friend is a good adviser. For car trouble, you ask one of them, for heartbreak another. Can a network learn whom to ask?</>}
      />

      <div className="lesson">
        <h2>A weight for every pair</h2>
        <p>
          A <Link href={`${R}/averaging-fairly`} style={link}>GCN</Link> weighs neighbours by a fixed rule, by how many friends they have. What they <em>say</em> plays no part. The remedy you know from the transformers: <Link href="/learn/attention-and-transformers/soft-look-up" style={link}>attention</Link>. For each pair, a small network gives a score, and a softmax over the friends turns the scores into weights:
        </p>
        <MathBlock>{String.raw`e_{ij} = \operatorname{LeakyReLU}\big(a^{\top}[\,W h_i \,\|\, W h_j\,]\big) \qquad \alpha_{ij} = \frac{e^{e_{ij}}}{\sum_{k\in N(i)} e^{e_{ik}}} \qquad h_i^{\text{new}} = \sigma\Big(\sum_{j}\alpha_{ij}\,W h_j\Big)`}</MathBlock>
        <p>
          The only difference from a transformer: there, everybody looks at everybody. Here, the graph says <strong>who may look at whom</strong>. Or the other way round: a transformer is a graph attention network on a graph in which everybody is connected with everybody.
        </p>
        <CodeBlock setup={""} fromScratch={codeGat} />
        <CodeOutput>{outGat}</CodeOutput>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A post about space has five answers, and one of them is really about gearboxes and landed there by mistake. What does attention do with it?</>}
          options={["It removes the link", "It gives it a small weight, but not zero", "Nothing, it counts like the others"]}
          nudge="Locked in. Compare both ways of weighing in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Begin with &ldquo;all the same&rdquo; and note how much the mixture is about cars. Then let each answer count by how well it fits and be stricter and stricter. After that, add more misplaced answers: from how many on does the mixture tip over, with means and with own weights?</>}
          insight={<>With equal weights, one gearbox among five takes a full fifth of the mixture. With own weights at a strictness of 5, only 3% are left for it. But the softmax never says zero, and four misplaced ones together get heard again, even if each of them is quiet. Attention turns down. It doesn&rsquo;t switch off.</>}
        >
          <OwnWeightLab />
        </LabFrame>

        <h2>Tested with made-up links</h2>
        <p>
          In the forum graph, nearly all links are good: 98.5% join posts of the same group. There&rsquo;s nothing to weigh there. So I made it worse on purpose and added links between random posts, as many as there are real ones, then three times as many:
        </p>
        <Facts
          head={["Made-up links for each real one", ...Q["made-up per real"].map(String)]}
          nums={[1, 2, 3]}
          rows={([["gcn", "fair averages (GCN)"], ["sage", "self and friends apart (SAGE)"], ["gat", "own weights (attention)"], ["friends only", "labels handed on"]] as const).map(([k, n]) => [n, ...Q[k].map((v) => share(v))])}
        />
        <p>
          Attention doesn&rsquo;t save it here. It does worst. With one made-up link for each real one, it falls from {share(Q.gat[0], 1)} to {share(Q.gat[1], 1)}, and with three, to {share(Q.gat[2], 1)}, below the plain averages ({share(Q.gcn[2], 1)}). The reason is in one more measurement. On average, it gives a real link {Q["look at real against made-up"][1]!.toFixed(2)} times the weight of a made-up one, so it doesn&rsquo;t even prefer the real links. Its weights come from the words of the two posts, and in short forum posts that&rsquo;s too little to tell a real answer from a random post. What holds up best is SAGE, which keeps a post&rsquo;s own words apart from its friends&rsquo; ({share(Q.sage[2], 1)} with three made-up links). It can learn to listen to its friends less.
        </p>

        <h2>When is it worth it?</h2>
        <ul>
          <li><strong>When neighbours differ a lot in how useful they are</strong>, and when you can tell by their numbers. If all are equally good, attention learns to average, only more slowly.</li>
          <li><strong>With several heads.</strong> As in a transformer, 4 or 8 judgements side by side make it calmer.</li>
          <li><strong>Not as an explanation.</strong> A large weight doesn&rsquo;t mean &ldquo;this neighbour was the reason&rdquo;. <Link href="/learn/attention-and-transformers/heat-maps" style={link}>You&rsquo;ve seen why</Link>.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In the formula above, the score of a pair is a sum of a part for i and a part for j, followed by a bend. All nodes rank the same three friends. What follows?</>,
            options: ["Each one can have their own favourite", "All of them put the three in the same order, since the part for i only shifts all scores", "The weights are all equal"],
            answer: 1,
            explain: <>That&rsquo;s a real weakness of the first version: the bend comes too late. If you put the bend <em>between</em> W and a, each node can have its own favourite. The repaired version is called GATv2.</>,
          }]}
        />

        <Backlinks items={[{ label: "Soft look-up", href: "/learn/attention-and-transformers/soft-look-up" }, { label: "Several heads", href: "/learn/attention-and-transformers/several-heads" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/asking-a-few", label: "Asking only a few" }} next={{ href: "/learn/networks-on-graphs/three-questions", label: "A node, a link, a whole graph" }} />
    </article>
  );
}
