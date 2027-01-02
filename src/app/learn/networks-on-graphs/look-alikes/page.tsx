import Link from "next/link";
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
import { LookAlikeLab } from "@/components/labs/LookAlikeLab";

export const metadata = {
  title: "Graphs it can't tell apart — Manifold",
  description:
    "The limits of message passing: colour refinement (the Weisfeiler-Leman test) as the upper bound, a hexagon against two triangles, sum against mean against max, all graphs with up to seven nodes counted, and how to see more.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type S_ = { graphs: number; pairs: number; "groups that look alike": number; "pairs that look alike": number; "still alike with distances": number };
const Q = facts.same as unknown as { "by size": Record<string, S_> };
const K = Object.entries(Q["by size"]);
const codeAlike = `import numpy as np

def colours(n, pairs, rounds=4):
    friends = [[] for _ in range(n)]
    for a, b in pairs: friends[a].append(b); friends[b].append(a)
    c = ["o"] * n                                            # everybody starts with the same colour
    for _ in range(rounds):
        c = [f"({c[i]}|{','.join(sorted(c[j] for j in friends[i]))})" for i in range(n)]      # my colour and the bag of my friends' colours
    return sorted(c)

ring = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0)]
triangles = [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3)]
path = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)]
print("ring against two triangles, told apart:", colours(6, ring) != colours(6, triangles))
print("ring against a path, told apart:       ", colours(6, ring) != colours(6, path))

# How you put friends together matters as well. One node, and the numbers of its friends:
bags = {"two 1s and two 3s": [1, 1, 3, 3], "one 1 and one 3": [1, 3], "one 1 and three 3s": [1, 3, 3, 3]}
for name, v in bags.items():
    print(f"{name:20} sum {sum(v):2}   mean {np.mean(v):.2f}   largest {max(v)}")`;
const outAlike = `ring against two triangles, told apart: False
ring against a path, told apart:        True
two 1s and two 3s    sum  8   mean 2.00   largest 3
one 1 and one 3      sum  4   mean 2.00   largest 3
one 1 and three 3s   sum 10   mean 2.50   largest 3`;

export default function LookAlikesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Graphs it can&rsquo;t tell apart</>}
        intro={<>Six people in one ring, or two groups of three. You see the difference at once. A network that asks its neighbours never will, no matter how long you train it.</>}
      />

      <div className="lesson">
        <h2>The best one can hope for</h2>
        <p>
          Imagine the best possible network of this kind. In each round, it would notice exactly what it has been told: its own state, and <strong>the bag</strong> of its friends&rsquo; states. Which state how often, but not from whom. You can play that through with colours, without any network. Everybody starts with the same colour. In each round, everybody gets a new one, for each different combination of &ldquo;my colour and my friends&rsquo; colours&rdquo;. If two graphs have the same bag of colours in the end, then <strong>no</strong> network that asks its neighbours can tell them apart.
        </p>
        <p>This test is older than neural networks (Weisfeiler and Leman, 1968).</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A ring of six, and two separate triangles. Six people and six friendships each time. After how many rounds are they told apart?</>}
          options={["After three, once somebody hears their own news again", "After six", "Never"]}
          nudge="Locked in. Turn up the rounds in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Begin with the ring and the two triangles. Why does everybody always keep the same letter? Then try the path and the star, and the two trees: after how many rounds are they told apart? And what about the two rings with a bridge?</>}
          insight={<>In the ring and in the triangles, everybody has exactly two friends who have exactly two friends, and so on forever. Nobody ever notices that in the triangle, their two friends also know <em>each other</em>. That&rsquo;s what it comes down to: such a network counts friends, but it doesn&rsquo;t see triangles.</>}
        >
          <LookAlikeLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeAlike} />
        <CodeOutput>{outAlike}</CodeOutput>
        <p>
          The second half shows that you can lose even more. The mean doesn&rsquo;t notice whether there are two friends or four, as long as the shares are equal. The largest doesn&rsquo;t notice anything but the largest. Only the <strong>sum</strong> can tell all three bags apart, and with a small network before and after it, it can distinguish any bag of a limited size. A network built like that reaches the limit of the colour test. It&rsquo;s called GIN.
        </p>

        <h2>How often does that happen?</h2>
        <p>There&rsquo;s an atlas of all graphs with up to seven nodes. I sent all of them through the colour test:</p>
        <Facts
          head={["Nodes", "Different graphs", "Pairs", "Pairs that look alike", "Still alike if everybody knows all distances"]}
          nums={[1, 2, 3, 4]}
          rows={K.map(([n, v]) => [n, big(v.graphs), big(v.pairs), String(v["pairs that look alike"]), String(v["still alike with distances"])])}
        />
        <p>
          So it&rsquo;s rare: 22 pairs out of 544,446. As soon as nodes carry different numbers, such as the kind of atom, it&rsquo;s rarer still. In most tasks, you&rsquo;ll never notice this limit. In chemistry, you will: rings of five and six carbon atoms are quite different things there.
        </p>

        <h2>Seeing more</h2>
        <ul>
          <li><strong>Tell them.</strong> Count triangles or rings beforehand and give each node the number as an input. Simple and very effective.</li>
          <li><strong>Distances.</strong> Tell each node how many others are one, two or three steps away. In the ring, that&rsquo;s 2, 2, 1, in the triangles 2, 0, 0.</li>
          <li><strong>Names by lot.</strong> Give each node a random number. Then somebody notices that their own number comes back after three steps. The answer wobbles a bit, though.</li>
          <li><strong>Pairs instead of nodes.</strong> States for pairs of nodes see triangles, but with n nodes there are n&sup2; pairs.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In a graph, every node has exactly three friends, and all nodes start with the same state. What does a network that asks its neighbours give for the nodes?</>,
            options: ["Different states, depending on their place", "The same state for all of them, whatever the graph looks like", "Random states"],
            answer: 1,
            explain: <>Everybody hears the same thing from equally many friends, round after round. All graphs of this kind with equally many nodes are one and the same to it.</>,
          }]}
        />

        <Backlinks items={[{ label: "Graphs and paths", href: "/learn/programming-and-algorithms/graphs-and-paths" }, { label: "A node, a link, a whole graph", href: `${R}/three-questions` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/news-from-far", label: "News from far away" }} next={{ href: "/learn/networks-on-graphs/leaks", label: "Leaks through the links" }} />
    </article>
  );
}
