import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Wa from "@/data/more/walks.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WalkWordsLab } from "@/components/labs/WalkWordsLab";

export const metadata = {
  title: "Walks become sentences — Manifold",
  description:
    "DeepWalk and node2vec: random walks through a graph, treated as sentences, give every node a vector. It splits a karate club without a single label, and it's worthless on a forum that falls into thousands of islands. When to use it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = Wa as unknown as { club: Record<string, { "two known": number }>; "two groups, nobody known": number; posts: Record<string, number>; islands: number };

export default function WalkSentencesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Walks become sentences</>}
        intro={<>You know a word by its neighbours. You know a person by theirs. So why not use the same method for both?</>}
      />

      <div className="lesson">
        <h2>A trick from the language track</h2>
        <p>
          <Link href="/learn/text-as-numbers/neighbours" style={link}>Word vectors</Link> come from a simple idea: words that turn up in the same places mean similar things. Count who stands near whom, squeeze the table, done.
        </p>
        <p>
          A graph has no sentences. But you can make some. Start at a node, go to a random neighbour, then to one of its neighbours, and write down whom you meet: <em>1, 14, 3, 9, 33, 24</em>. That&rsquo;s a sentence whose words are people. Make a few dozen of them from each node, and hand them to the very same program that makes word vectors. That&rsquo;s <strong>DeepWalk</strong>.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The karate club again, 34 people. You get vectors from walks and split them into two groups, without knowing a single label. How many end up on their real side?</>}
          options={["About half, it’s guessing", "About three quarters", "Nearly all"]}
          nudge="Locked in. Look at “the map made from walks” in the lab."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Start a few walks from the same person. How often do they cross to the other side? Then look at the map. Who stands between the groups?</>}
          insight={<>Most walks stay on one side for a while. So people of one side turn up in the same sentences, and get similar vectors. On average, {Math.round(D["two groups, nobody known"] * 34)} of 34 end up on their real side, and no label was used.</>}
        >
          <WalkWordsLab />
        </LabFrame>

        <h2>Which way to walk</h2>
        <p>
          You can steer the walk. If it likes to turn back, it explores one corner thoroughly. If it prefers places far from the last one, it wanders through the whole graph. The version with these two dials is called <strong>node2vec</strong>. In our small club, it made no difference: with two members known, all three kinds of walks sorted {share(D.club["stay close"]["two known"])} to {share(D.club["any friend alike"]["two known"])} correctly.
        </p>

        <h2>And on the forum?</h2>
        <p>
          There, too, posts are linked, by who answers whom. Ten posts of each group have a label, and a straight line sorts the rest. Its input is either the vector of the words, or the one from the walks, or both:
        </p>
        <Facts
          head={["What it knows about a post", "Sorted right"]}
          nums={[1]}
          rows={[
            ["walks only", share(D.posts["walks only"])],
            ["words only", share(D.posts["words only"])],
            ["both", share(D.posts.both)],
          ]}
        />
        <p>
          A disaster. With twenty groups, guessing gets 5%, so {share(D.posts["walks only"])} is hardly anything, and adding the walks to the words even does harm. Why?
        </p>
        <p>
          Because this graph falls into {big(D.islands)} islands, each one a single conversation. No walk ever leads from one to another. So the vectors say very precisely <em>which conversation</em> a post belongs to, and nothing about how two conversations are related. If no post of your island has a label, you know nothing. The <Link href={`${R}/simple-rivals`} style={link}>simple way</Link>, averaging the <em>words</em> of the neighbours, does much better on the same graph.
        </p>

        <h2>When to use it</h2>
        <Facts
          head={["Situation", "Take"]}
          rows={[
            ["the nodes have no features, only links, and everything hangs together", "walks. They’re quick, need no labels, and the vectors serve many purposes"],
            ["the nodes have good features", "a graph network, or averages over neighbours"],
            ["new nodes keep coming", "a graph network. Walks give vectors only to nodes that were there"],
            ["many small islands", "not walks"],
          ]}
        />
        <Callout color={CORAL} title={<>Two kinds of similar</>}>
          Walks find people who are <em>near</em> each other. Two teachers in two different towns play the same role, but never meet, so their vectors have nothing in common. If you&rsquo;re looking for equal roles, describe each node by the shape of its surroundings: how many friends, how many triangles, and so on.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "What takes the place of a sentence in DeepWalk?", options: ["The list of all neighbours", "A random walk through the graph", "A label"], answer: 1, explain: "The nodes a walk passes are the words. Nodes that are often passed shortly after each other get similar vectors." },
            { q: "After training, somebody new joins the network. What’s their vector?", options: ["The average of all others, computed automatically", "There’s none. You need new walks and more training", "Zero, and that’s fine"], answer: 1, explain: "Each node has its own row in a table, as with words. A graph network, on the other hand, can work out a vector for anybody from their features and neighbours." },
            { q: "Why did the walks fail on the forum?", options: ["The posts were too short", "Conversations aren’t linked to each other, so the walks say nothing about how they’re related", "There were too many posts"], answer: 1, explain: "Vectors from walks can only compare what a walk can connect. Between islands there’s no comparison at all." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Predicting the neighbours (word2vec)", href: "/learn/text-as-numbers/predicting-neighbours" }, { label: "Against simple rivals", href: `${R}/simple-rivals` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/three-questions", label: "A node, a link, a whole graph" }} next={{ href: "/learn/networks-on-graphs/all-the-same", label: "Everyone ends up the same" }} />
    </article>
  );
}
