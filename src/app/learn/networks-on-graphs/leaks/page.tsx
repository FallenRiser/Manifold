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
import { LeftInLab } from "@/components/labs/LeftInLab";

export const metadata = {
  title: "Leaks through the links — Manifold",
  description:
    "Honest tests on graphs: hide the links you ask for, during training as well, split by conversation or by time, and measure what is left, with 14,335 forum answers as the example.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.leak as unknown as Record<string, { "as reported": number; "in real use": number }>;
const C = (facts.leak as unknown as { conversations: Record<string, { words: number; "words and friends": number }> }).conversations;
const codeLeak = `import numpy as np

rng = np.random.default_rng(0)
# Pure chance: 2,000 people, 6,000 friendships drawn by lot. Nothing here can be predicted.
n = 2000
pairs = rng.integers(0, n, size=(6000, 2)); pairs = pairs[pairs[:, 0] != pairs[:, 1]]
test, train = pairs[:1000], pairs[1000:]
no = rng.integers(0, n, size=(1000, 2))
x = rng.normal(size=(n, 64)) / 8                                    # random numbers for everybody

def state(links):                                                   # one round: own numbers plus the friends' ones
    h = x.copy()
    np.add.at(h, links[:, 0], x[links[:, 1]]); np.add.at(h, links[:, 1], x[links[:, 0]])
    return h
def auc(h):                                                         # does a true pair fit better than a random one?
    fit = lambda p: (h[p[:, 0]] * h[p[:, 1]]).sum(axis=1)
    return np.mean(fit(test)[:, None] > fit(no)[None])
print(f"the asked-for links left in the graph: {auc(state(pairs)):.2f}")
print(f"taken out:                             {auc(state(train)):.2f}")`;
const outLeak = `the asked-for links left in the graph: 0.93
taken out:                             0.51`;

export default function GraphLeaksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Leaks through the links</>}
        intro={<>You hide the label of a post in the test. But the post next to it quotes half of it. In a graph, information gets through every gap.</>}
      />

      <div className="lesson">
        <h2>Leak one: the answer is in the question</h2>
        <p>
          You want to predict which posts answer each other. As a test, you take 10% of the known answers and ask: do these two belong together? If the edge between them is <strong>still in the graph</strong>, then both have already exchanged their notes. Their states resemble each other because they&rsquo;re connected. The network only has to notice that, and in real use, where the edge doesn&rsquo;t exist yet, it&rsquo;s helpless.
        </p>
        <CodeBlock setup={""} fromScratch={codeLeak} />
        <CodeOutput>{outLeak}</CodeOutput>
        <p>These friendships were drawn by lot. Nobody in the world can predict them. And still, the careless test reports an excellent value.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>And on the real forum answers: how does the network with the links left in do <em>in real use</em>, compared with one that was trained honestly?</>}
          options={["The same, only the report was too good", "Worse, because it learned to look for the wrong thing", "Better, because it saw more data"]}
          nudge="Locked in. The lab compares report and reality."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Compare the two bars for &ldquo;left in&rdquo; and for &ldquo;taken out&rdquo;. Which report would you rather show your boss, and which network would you rather use? How does the one without any graph do?</>}
          insight={<>With the links left in, the report says 0.99, and in real use you get 0.89. Taken out, the report says 0.92, and you get 0.92. So the network with the poorer report is the better one. The careless one spent its training learning to notice a link that won&rsquo;t be there.</>}
        >
          <LeftInLab />
        </LabFrame>
        <p>
          So: take the asked-for edges out <strong>before</strong> the rounds, in the test <em>and in training</em>. In each training step, too, the edges that are just being asked for have to be hidden. Otherwise, it learns &ldquo;whoever is connected is connected&rdquo;.
        </p>

        <h2>Leak two: the conversation on both sides</h2>
        <p>
          In naming the group, the graph falls apart into islands, one for each conversation. If you deal out labels at random, then a conversation has labelled posts and test posts. That&rsquo;s fine if it will be like that in real use. But if the question will be &ldquo;what&rsquo;s this <em>new</em> conversation about?&rdquo;, it&rsquo;s a leak. Then whole conversations belong on one side:
        </p>
        <Facts
          head={["The labels come", "Words only", "Words and friends"]}
          nums={[1, 2]}
          rows={Object.entries(C).map(([k, v]) => [k.replace("labels ", "").replace("only ", "only "), share(v.words), share(v["words and friends"])])}
        />
        <p>
          If the labels come only from other conversations, the words lose two points and the friends seven. So a part of the advantage was simply a labelled neighbour in the same conversation. What&rsquo;s left is real: still {Math.round((C["labels only from other conversations"]["words and friends"] - C["labels only from other conversations"].words) * 100)} points more than with words alone.
        </p>

        <h2>Leak three: the future</h2>
        <p>
          Graphs grow. A scientific paper gets its citations <em>later</em>. An account gets its many complaints after it has been reported as stolen. If you use today&rsquo;s graph to predict something from last year, the future is in it. So cut by time: only nodes and edges that already existed at the moment of the question.
        </p>

        <h2>A list before every test on graphs</h2>
        <ul>
          <li>Which edges will exist at the moment I ask? Only those may be in.</li>
          <li>Are the edges I ask for hidden, in training as well?</li>
          <li>Will there be labelled neighbours in real use? If not, separate whole islands.</li>
          <li>Were the numbers of friends worked out on the graph <em>before</em> the cut?</li>
          <li>Are the &ldquo;no&rdquo; pairs as hard as in reality, or drawn at random and ridiculously easy?</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A team predicts which protein pairs act on each other, with an AUC of 0.97. Proteins with many known partners get high values with <em>everybody</em>. What might it have learned?</>,
            options: ["The chemistry of binding", "Which proteins are popular, or simply well studied. Test on pairs of proteins that are both new", "Nothing at all"],
            answer: 1,
            explain: <>In random &ldquo;no&rdquo; pairs, there are mostly rare proteins, in the &ldquo;yes&rdquo; pairs mostly well-studied ones. So counting partners is enough for a fine value. That happened in real studies.</>,
          }]}
        />

        <Backlinks items={[{ label: "Leakage", href: "/learn/data-workflow" }, { label: "Already seen", href: "/learn/large-language-models/already-seen" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/look-alikes", label: "Graphs it can't tell apart" }} next={{ href: "/learn/networks-on-graphs/molecules", label: "Molecules" }} />
    </article>
  );
}
