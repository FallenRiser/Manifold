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
import { AskFriendsLab } from "@/components/labs/AskFriendsLab";

export const metadata = {
  title: "Asking your neighbours — Manifold",
  description:
    "Message passing: every node collects what its neighbours say, mixes it with its own state and passes it through shared weights. After k rounds, it knows everything within k steps. A complete two-layer network in NumPy and PyTorch.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeRound = `import numpy as np

rng = np.random.default_rng(1)
pairs = [(0, 1), (1, 2), (1, 3), (2, 3), (3, 4), (4, 5), (5, 6)]                    # a village of seven
A = np.zeros((7, 7))
for a, b in pairs: A[a, b] = A[b, a] = 1
x = np.eye(7)                                                                      # everybody knows only themselves

W_self, W_friends = rng.normal(size=(7, 7)), rng.normal(size=(7, 7))
def layer(h):
    heard = A @ h / A.sum(axis=1, keepdims=True)                                   # the mean of the friends' notes
    return np.maximum(0, h @ W_self + heard @ W_friends)                           # own note and theirs, through shared weights

h = x
known = np.eye(7, dtype=bool)
for k in range(1, 4):
    h = layer(h)
    known = known | (A @ known > 0)                                                # who can have reached whom?
    print(f"after round {k}: A knows of", "".join(c for c, v in zip("ABCDEFG", known[0]) if v), "  G knows of", "".join(c for c, v in zip("ABCDEFG", known[6]) if v))
print("weights in one layer:", W_self.size + W_friends.size, " for 7 people, and for 7 million")`;
const outRound = `after round 1: A knows of AB   G knows of FG
after round 2: A knows of ABCD   G knows of EFG
after round 3: A knows of ABCDE   G knows of DEFG
weights in one layer: 98  for 7 people, and for 7 million`;
const torchMp = `class AskFriends(nn.Module):
    def __init__(self, a, b):
        super().__init__()
        self.me, self.them = nn.Linear(a, b), nn.Linear(a, b, bias=False)

    def forward(self, h, edges):                       # edges: two rows, "who hears" and "who speaks"
        hears, speaks = edges
        heard = torch.zeros_like(h).index_add(0, hears, h[speaks])          # add up all notes at their address
        count = torch.bincount(hears, minlength=len(h)).clamp(min=1)[:, None]
        return self.me(h) + self.them(heard / count)

class GraphNet(nn.Module):
    def __init__(self, a, h, kinds):
        super().__init__()
        self.one, self.two = AskFriends(a, h), AskFriends(h, kinds)

    def forward(self, x, edges):
        return self.two(F.relu(self.one(x, edges)), edges)                  # two rounds: friends of friends`;

export default function AskingNeighboursPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>Asking your neighbours</>}
        intro={<>Everybody writes a note with their numbers and hands a copy to each friend. Everybody reads the notes they got, thinks a little, and writes a new one. That&rsquo;s the whole network.</>}
      />

      <div className="lesson">
        <h2>One round</h2>
        <p>Each node has a list of numbers, its <em>state</em> h. A layer consists of three steps, for all nodes at the same time:</p>
        <ol>
          <li><strong>Collect.</strong> Take the states of all your neighbours.</li>
          <li><strong>Put together.</strong> Sum, mean or the largest: something that <Link href={`${R}/no-first-node`} style={link}>doesn&rsquo;t care about the order</Link>.</li>
          <li><strong>Renew.</strong> Mix the result with your own state and pass it through weights and a bend.</li>
        </ol>
        <MathBlock>{String.raw`h_i^{\text{new}} = \sigma\Big(h_i\,W_{\text{self}} + \underset{j \in N(i)}{\operatorname{mean}}\, h_j\; W_{\text{friends}}\Big)`}</MathBlock>
        <p>N(i) are the neighbours of i. This principle is called <em>message passing</em>. Nearly every network on graphs is a variant of it.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>In a village, A and G are five friendships apart. After how many rounds can A know anything about G&rsquo;s number?</>}
          options={["After the first, since everybody asks", "After five", "After seven, one for each person"]}
          nudge="Locked in. Step through the rounds in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Follow G&rsquo;s 80 on its way to the left. How much of it is still left when it gets to A, if means are taken? Then take sums and turn the rounds up. Then the largest: what can you no longer see at the end?</>}
          insight={<>News travels exactly one step per round. So the number of layers says how far everybody can see. With means, G&rsquo;s 80 has shrunk to less than 1 by the time it gets to A. With sums, the numbers explode. And &ldquo;the largest&rdquo; carries the 80 undiminished, but forgets how many had it.</>}
        >
          <AskFriendsLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeRound} />
        <CodeOutput>{outRound}</CodeOutput>
        <p>
          Look at the last line. The weights belong to the <strong>layer</strong>, not to the people. Everybody uses the same ones. So the same network runs on 7 or on 7 million nodes, and on graphs it has never seen.
        </p>

        <h2>In PyTorch</h2>
        <CodeBlock fromScratch={torchMp} />
        <p>
          Real graphs are nearly empty. With a million people, the table would have a trillion entries, almost all of them 0. So you store only the <strong>list of edges</strong> and add up the notes at their address. The work then grows with the number of edges, not with the square of the number of nodes.
        </p>

        <h2>You know this already</h2>
        <Facts
          head={["Seen from here", "is"]}
          rows={[["a convolution on a picture", "asking the eight neighbouring pixels, with a separate weight for each direction"], ["attention", "asking everybody, with a weight that’s worked out anew each time"], ["a recurrent network", "asking only the one before you"], ["handing labels on in the karate club", "asking friends, without any weights"]]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A network with 3 rounds is to decide whether two people are in the same island (connected by any path). The islands are up to 20 steps long. Can it?</>,
            options: ["Yes, with enough training", "No. After 3 rounds, nobody knows anything about people more than 3 steps away", "Only with larger states"],
            answer: 1,
            explain: <>That&rsquo;s a limit no training can shift. You&rsquo;d need more rounds, which <Link href={`${R}/all-the-same`} style={link}>brings its own trouble</Link>, or shortcuts through the graph.</>,
          }]}
        />

        <Backlinks items={[{ label: "The window that slides", href: "/learn/convolutional-networks/the-window" }, { label: "How much can one unit see?", href: "/learn/convolutional-networks/the-view" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/no-first-node", label: "The order of the nodes breaks things" }} next={{ href: "/learn/networks-on-graphs/one-round-by-hand", label: "One round by hand" }} />
    </article>
  );
}
