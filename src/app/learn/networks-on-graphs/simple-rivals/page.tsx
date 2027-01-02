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
import { RivalsLab } from "@/components/labs/RivalsLab";

export const metadata = {
  title: "Against simple rivals — Manifold",
  description:
    "Eight ways to label forum posts, from words alone to graph attention, five splits each: how much the links bring, how much the network brings on top, how it depends on the number of labels and neighbours, and which baselines belong in every graph paper.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q_ = { mean: number; starts: number[]; "by answers": number[]; seconds: number };
const Q = facts.posts as unknown as { posts: number; answers: number; islands: number; "same group": number; right: Record<string, Q_> };
const B = facts.labels as unknown as { each: number[]; "words only": number[]; "friends only": number[]; both: number[] };
const K = facts.karate as unknown as Record<string, number>;
const codeLine = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

# The recipe in small, on data you know: link each digit with its 5 nearest neighbours, average twice, classify
X, y = load_digits(return_X_y=True); X = X / 16
D = ((X[:, None] - X[None]) ** 2).sum(axis=2) if len(X) < 500 else (X ** 2).sum(1)[:, None] + (X ** 2).sum(1) - 2 * X @ X.T
near = np.argsort(D, axis=1)[:, :6]                                   # myself and my five nearest
rng = np.random.default_rng(0)
plain, averaged = [], []
smooth = X[near].mean(axis=1); smooth = smooth[near].mean(axis=1)     # <- the one line: twice the mean of the neighbours
for s in range(20):
    known = np.concatenate([rng.choice(np.flatnonzero(y == c), 3, replace=False) for c in range(10)])       # 3 labels per digit
    test = np.setdiff1d(np.arange(len(y)), known)
    for Z, out in [(X, plain), (smooth, averaged)]:
        out.append(LogisticRegression(max_iter=500).fit(Z[known], y[known]).score(Z[test], y[test]))
print(f"3 labels per digit, straight classifier: {np.mean(plain):.1%}, after averaging the neighbours twice: {np.mean(averaged):.1%}")
print("no network, no training of the averaging, and all it needed were the unlabelled digits")`;
const outLine = `3 labels per digit, straight classifier: 80.5%, after averaging the neighbours twice: 88.8%
no network, no training of the averaging, and all it needed were the unlabelled digits`;

export default function SimpleRivalsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Against simple rivals</>}
        intro={<>Averaging your friends&rsquo; words takes one line. Training a graph network takes an afternoon. Do you get anything for the afternoon?</>}
      />

      <div className="lesson">
        <h2>The line-up</h2>
        <p>
          Back to the {big(Q.posts)} forum posts. 20 groups, 10 labelled posts in each. {share(Q["same group"], 1)} of the links join posts of the same group, so friends are excellent advisers here. Eight methods compete, in three colours: those that look only at the words, those that use the links <em>without</em> a network, and the networks.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Two rivals: a graph network with two layers, and a straight classifier on words that were simply averaged twice over the friends. How far apart are they?</>}
          options={["The network is at least 10 points ahead", "They’re within a few points of each other", "The simple one is far ahead"]}
          nudge="Locked in. The lab sorts them."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Look at the order over all posts. How large is the step from orange to green, and how large the one from green to violet? Then count only posts with one friend, and only those with four or more. Where do the links bring most?</>}
          insight={<>The great step is the one from words to words with friends, from 47% to 72%. Averaging the words of the friends twice and drawing straight lines is all it takes. The best two networks land just behind it, within the luck of the split. With four or more friends the links bring 31 points, with a single one 20.</>}
        >
          <RivalsLab />
        </LabFrame>

        <Facts
          head={["", "Right", "Lowest and highest of five", "Time"]}
          nums={[1, 2, 3]}
          rows={([["words only, straight", "words, a straight classifier"], ["words only, network", "words, a small network"], ["friends only", "labels handed on, no words"], ["words averaged, straight", "words averaged twice, straight"], ["words first, then hand on", "words first, then handed on"], ["gcn", "GCN"], ["sage", "SAGE"], ["gat", "attention"]] as const).map(([k, n]) => [n, share(Q.right[k].mean, 1), `${share(Math.min(...Q.right[k].starts))} to ${share(Math.max(...Q.right[k].starts))}`, `${Q.right[k].seconds < 1 ? Q.right[k].seconds.toFixed(1) : Math.round(Q.right[k].seconds)} s`])}
        />
        <p>
          The simple method is in front, by less than the spread of the five splits. So call it a draw. But not in time: averaging took {Q.right["words averaged, straight"].seconds.toFixed(2)} seconds, attention {Math.round(Q.right.gat.seconds)}. And handing on labels without any words is hopeless here, because the graph falls apart into {big(Q.islands)} conversations, and most of them contain no labelled post.
        </p>

        <h2>The one line</h2>
        <CodeBlock setup={""} fromScratch={codeLine} />
        <CodeOutput>{outLine}</CodeOutput>
        <p>This works even where there&rsquo;s no graph at first: here, every digit was simply linked with its nearest neighbours. The unlabelled examples do the work.</p>

        <h2>Few labels, many labels</h2>
        <Facts
          head={["Labelled posts per group", ...B.each.map(String)]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["words only", ...B["words only"].map((v) => share(v))], ["labels handed on, no words", ...B["friends only"].map((v) => share(v))], ["both: words averaged over friends", ...B.both.map((v) => share(v))]]}
        />
        <p>
          Words and friends together are best at every count, by 18 to 26 points. Measured against the words alone, the friends help most when labels are scarce. With one labelled post per group, both together get more than twice as much ({share(B.both[0], 1)} against {share(B["words only"][0], 1)}). Labels handed on without any words need many labels: with 100 per group, they draw level with the words alone ({share(B["friends only"][4], 1)}), and with one, they get {share(B["friends only"][0], 1)}. Most conversations then contain no labelled post at all.
        </p>

        <h2>And in the karate club</h2>
        <p>
          There, everything depends on two labels. Handing them on got {share(K["labels handed on"])}, the network {share(K["asks its neighbours"])}. But a detail decided it: the split has to be made at the <em>mean</em>, not at one half. If you forget that, handing on falls to {share(K["labels handed on, split at a half"])}, and the network would look like the winner. So take trouble with the simple rival, too. Otherwise you&rsquo;ve beaten a straw man.
        </p>

        <h2>Always run these alongside</h2>
        <ol>
          <li><strong>Without the graph.</strong> The same network with all links removed. What&rsquo;s the graph worth at all?</li>
          <li><strong>Without the numbers.</strong> Only handing labels on. What do the links know by themselves?</li>
          <li><strong>Averaged, then straight.</strong> One line. What does the learning between the rounds bring?</li>
          <li><strong>A handful of hand-made numbers per node</strong> (number of friends, triangles, mean of the neighbours) into boosted trees. In payments and accounts, that&rsquo;s hard to beat.</li>
        </ol>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A paper reports: &ldquo;Our graph network gets 84%, a network without a graph 61%.&rdquo; What can you conclude about their new kind of layer?</>,
            options: ["It’s 23 points better than others", "Nothing yet. Perhaps the 23 points come from the graph alone, and averaging twice would get 84% as well", "It’s useless"],
            answer: 1,
            explain: <>Two things were changed at the same time: graph or no graph, and the new layer. The missing row in the table is the simplest method <em>with</em> the graph.</>,
          }]}
        />

        <Backlinks items={[{ label: "A fair race", href: "/learn/optimisation/a-fair-race" }, { label: "Which one (language)", href: "/learn/recurrent-networks/which-one" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/kinds-of-links", label: "Friends of different kinds" }} next={{ href: "/learn/networks-on-graphs/when-not", label: "When a graph is the wrong idea" }} />
    </article>
  );
}
