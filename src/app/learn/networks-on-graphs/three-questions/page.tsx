import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ThreeQuestionsLab } from "@/components/labs/ThreeQuestionsLab";

export const metadata = {
  title: "A node, a link, a whole graph — Manifold",
  description:
    "Node classification, link prediction and graph classification with the same message-passing body: which head, which loss, which negatives, and why sum, mean and max answer different questions about a whole graph.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const torchHeads = `h = body(x, edges)                                      # after some rounds: a state for each node

# 1. a question about each node
node_loss = F.cross_entropy(to_kinds(h)[known], kind[known])               # only a few are labelled; all of them take part

# 2. a question about pairs
score = (h[a] * h[b]).sum(dim=1)                                           # how well do both ends fit together?
pair_loss = F.binary_cross_entropy_with_logits(score, is_linked)

# 3. a question about whole graphs. A batch is simply one large graph with many islands
whole = torch.zeros(num_graphs, h.shape[1]).index_add(0, island, h)        # add up everybody on the same island
graph_loss = F.mse_loss(to_number(whole)[:, 0], boiling_point)`;
const codePool = `import numpy as np

# three little graphs, already after the rounds: one number per node
graphs = {"2 red, 1 blue": [1, 1, 0], "4 red, 2 blue": [1, 1, 1, 1, 0, 0], "1 red, 2 blue": [1, 0, 0]}
print(f"{'':15} sum  mean  largest")
for name, v in graphs.items():
    print(f"{name:15} {sum(v):3}  {np.mean(v):.2f}  {max(v):5}")`;
const outPool = `                sum  mean  largest
2 red, 1 blue     2  0.67      1
4 red, 2 blue     4  0.67      1
1 red, 2 blue     1  0.33      1`;

export default function ThreeQuestionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>A node, a link, a whole graph</>}
        intro={<>Which side is she on? Will these two become friends? Is this club going to split? Three questions about the same graph, and only the last step is different.</>}
      />

      <div className="lesson">
        <h2>One body, three heads</h2>
        <p>
          The rounds of <Link href={`${R}/asking-neighbours`} style={link}>asking neighbours</Link> are always the same. At the end, each node has a state that contains itself and its surroundings. What you do with it depends on the question.
        </p>
        <LabFrame
          accent={CORAL}
          tryThis={<>Tap some people and look at their two numbers. Then switch to two people: do numbers 1 and 34, the two opponents, fit together? And 24 and 30? At the end, ask about the whole club: which step does it take that the other two don&rsquo;t?</>}
          insight={<>The numbers in the lab don&rsquo;t come from a trained network, only from six rounds of handing on. Still, they&rsquo;re enough to see the principle: for a node, you look at its state. For a link, you compare two states. For a graph, you put all states together, in a way that doesn&rsquo;t depend on the order.</>}
        >
          <ThreeQuestionsLab />
        </LabFrame>
        <CodeBlock fromScratch={torchHeads} />

        <h2>1. A question about each node</h2>
        <p>
          Which group does this post belong to? Is this account stolen? Often there&rsquo;s only <em>one</em> large graph and very few labels. Then all nodes take part in the rounds, but only the labelled ones in the loss. The unlabelled ones help all the same, because they carry news. That&rsquo;s called <em>semi-supervised</em>.
        </p>

        <h2>2. A question about a pair</h2>
        <p>
          Will these two become friends? Will this customer buy that book? You compare the two states, with a dot product for example. The labels are free: every existing link is a &ldquo;yes&rdquo;. For the &ldquo;no&rdquo;, you draw pairs that aren&rsquo;t linked. How you draw them decides what gets learned. If you draw at random, a post about hockey and one about encryption, the task is ridiculously easy. And there&rsquo;s a nasty <Link href={`${R}/leaks`} style={link}>trap</Link> in it.
        </p>

        <h2>3. A question about the whole</h2>
        <p>
          At how many degrees does this molecule boil? Is this program a virus? Here you have many small graphs, each with its own label. All the states have to become a single one, and there are three ways:
        </p>
        <CodeBlock setup={""} fromScratch={codePool} />
        <CodeOutput>{outPool}</CodeOutput>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You want to predict the <em>weight</em> of a molecule. Which way of putting the atoms together is right?</>}
          options={["Mean", "Sum", "The largest"]}
          nudge="Locked in. Compare the first two rows of the output."
        />

        <Facts
          head={["Put together by", "Sees", "Good for"]}
          rows={[["sum", "how many of each", "things that grow with size: weight, energy, total cost"], ["mean", "which shares", "things that don’t depend on size: concentration, mood"], ["largest", "whether it occurs at all", "“does it contain a poisonous group?”"]]}
        />
        <p>The mean can&rsquo;t tell the first two graphs apart, and the largest can&rsquo;t tell any of the three apart. Only the sum sees all the differences here. On the other hand, it has trouble with graphs that are much larger than any it was trained on.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You have 5,000 molecules with 20 atoms each. How do you put them into a batch of 64?</>,
            options: ["As 64 tables, filled up to the same size", "As one large graph with 64 islands and a list that says which atom belongs to which island", "It doesn’t work, one after the other"],
            answer: 1,
            explain: <>There&rsquo;s no edge between the islands, so nobody hears anything from another molecule. It costs nothing extra, and there&rsquo;s no filling up.</>,
          }]}
        />

        <Backlinks items={[{ label: "Asking your neighbours", href: `${R}/asking-neighbours` }, { label: "Pooling in pictures", href: "/learn/convolutional-networks/pooling" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/weighing-neighbours", label: "Weighing neighbours (attention)" }} next={{ href: "/learn/networks-on-graphs/walks-as-sentences", label: "Walks become sentences" }} />
    </article>
  );
}
