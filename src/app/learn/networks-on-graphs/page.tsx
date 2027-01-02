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
import { ClubSplitLab } from "@/components/labs/ClubSplitLab";

export const metadata = {
  title: "When rows aren't separate — Manifold",
  description:
    "Graph data and why it matters: a karate club of 34 people that split in two, two known sides, and labels that travel along friendships. What a graph is, where it occurs, and what this track covers.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.karate as unknown as Record<string, number>;
const codeClub = `import numpy as np

# Who is friends with whom: 78 pairs. Collected by an anthropologist in a karate club, 1970 to 1972.
friends = """0-1 0-2 0-3 0-4 0-5 0-6 0-7 0-8 0-10 0-11 0-12 0-13 0-17 0-19 0-21 0-31 1-2 1-3 1-7 1-13 1-17 1-19 1-21 1-30
2-3 2-7 2-8 2-9 2-13 2-27 2-28 2-32 3-7 3-12 3-13 4-6 4-10 5-6 5-10 5-16 6-16 8-30 8-32 8-33 9-33 13-33 14-32 14-33
15-32 15-33 18-32 18-33 19-33 20-32 20-33 22-32 22-33 23-25 23-27 23-29 23-32 23-33 24-25 24-27 24-31 25-31 26-29
26-33 27-33 28-31 28-33 29-32 29-33 30-32 30-33 31-32 31-33 32-33"""
pairs = np.array([p.split("-") for p in friends.split()], dtype=int)
A = np.eye(34); A[pairs[:, 0], pairs[:, 1]] = A[pairs[:, 1], pairs[:, 0]] = 1       # everybody also counts as their own friend
mean_of_friends = A / A.sum(axis=1, keepdims=True)

lean = np.zeros(34); lean[0], lean[33] = -1, 1                                      # we know the side of two people only
for step in range(50):
    lean = mean_of_friends @ lean                                                   # everybody takes the mean of their friends
    lean[0], lean[33] = -1, 1                                                       # ... except these two
side = (lean > lean.mean()).astype(int)

really = np.ones(34, dtype=int); really[[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 16, 17, 19, 21]] = 0
others = np.setdiff1d(np.arange(34), [0, 33])
print("side of everybody:", *side)
print(f"right: {(side == really)[others].sum()} of 32. Wrong:", [int(i) + 1 for i in others if side[i] != really[i]])`;
const outClub = `side of everybody: 0 0 0 0 0 0 0 0 1 1 0 0 0 0 1 1 0 0 1 0 1 0 1 1 1 1 1 1 1 1 1 1 1 1
right: 31 of 32. Wrong: [9]`;

export default function GraphsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Beginner"]}
        title={<>When rows aren&rsquo;t separate</>}
        intro={<>Show me your friends, and I&rsquo;ll tell you who you are. Nearly every method on this site so far would have to ignore that sentence.</>}
      />

      <div className="lesson">
        <h2>A quarrel in a karate club</h2>
        <p>
          At the beginning of the 1970s, an anthropologist watched a karate club at a university. 34 people, and he wrote down who met whom outside the lessons: 78 friendships. Then the trainer (no. 1) and the president (no. 34) fell out, and the club split in two. Everybody had to decide.
        </p>
        <p>
          Now suppose you know only which side these two are on. About the other 32, you know nothing: no age, no belt, no opinion. Only who&rsquo;s friends with whom. Can you say where everybody went?
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Two people whose side you know, 32 you don&rsquo;t, and only the friendships. How many of the 32 can you get right?</>}
          options={["About 16, that’s guessing", "About 24", "30 or more"]}
          nudge="Locked in. Turn up the rounds in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Turn up the rounds one by one and watch how the two colours spread from friend to friend. Then show how it really ended. Who&rsquo;s wrong? After that, tap other people, so that you know two <em>less important</em> members instead. Does it still work?</>}
          insight={<>With the two leaders, 31 of 32 are right after 50 rounds, and only no. 9 is wrong. And no. 9 really was a special case: he sided with the president but went with the trainer&rsquo;s club, because he was three weeks away from his black belt. With any two members, one from each side, it&rsquo;s still {share(Q["labels handed on"])} on average.</>}
        >
          <ClubSplitLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeClub} />
        <CodeOutput>{outClub}</CodeOutput>
        <p>No weights, no training. Only one idea: <strong>your neighbours say something about you.</strong></p>

        <h2>What a graph is</h2>
        <p>
          A <strong>graph</strong> consists of <em>nodes</em> (here: people) and <em>edges</em> (here: friendships). Nodes can carry numbers, such as an age. Edges can have a direction (&ldquo;follows&rdquo;) or a weight (&ldquo;12 messages a day&rdquo;). You&rsquo;ve met graphs before, when it was about <Link href="/learn/programming-and-algorithms/graphs-and-paths" style={link}>shortest paths</Link>. Here, we want to <em>learn</em> from them.
        </p>
        <Facts
          head={["Graph", "Nodes", "Edges"]}
          rows={[["a molecule", "atoms", "bonds"], ["a shop", "customers and products", "bought"], ["the road network", "crossings", "roads"], ["scientific papers", "papers", "cites"], ["payments", "accounts", "money sent"], ["a forum", "posts", "answers"]]}
        />

        <h2>Why ordinary methods don&rsquo;t fit</h2>
        <p>
          Nearly everything on this site begins with a table: one row per example, and the rows have nothing to do with each other. &ldquo;Independent and identically distributed&rdquo; is the technical term. In a graph, the most interesting thing is <strong>between</strong> the rows. A network that looks at one row at a time never gets to see it: here, it would be right in {share(Q["asks nobody"])} of the cases, just like guessing.
        </p>
        <p>
          But careful, this track is a sober one. In this first example, a simple rule is <em>better</em> than a trained network, {share(Q["labels handed on"])} against {share(Q["asks its neighbours"])} over many pairs of known members. We&rsquo;ll keep checking <Link href={`${R}/simple-rivals`} style={link}>whether the network is worth it</Link>.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Which of these is <em>not</em> well described as a graph?</>,
            options: ["Emails between employees", "The heights of 500 randomly chosen people", "Pages of an encyclopedia that link to each other"],
            answer: 1,
            explain: <>There&rsquo;s no connection between the 500 people that you&rsquo;d know of. A table is enough. You could invent edges, &ldquo;similar height&rdquo;, for example, but they contain nothing that isn&rsquo;t in the table already.</>,
          }]}
        />

        <Backlinks items={[{ label: "k-nearest neighbours", href: "/learn/k-nearest-neighbors" }, { label: "Graphs and paths", href: "/learn/programming-and-algorithms/graphs-and-paths" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more", label: "Seeing more than a label" }} next={{ href: "/learn/networks-on-graphs/who-matters", label: "Who matters?" }} />
    </article>
  );
}
