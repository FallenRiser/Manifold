import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Facts } from "@/components/textDraw";
import { WhoGetsWhichLab } from "@/components/labs/WhoGetsWhichLab";

export const metadata = {
  title: "Who gets which box? — Manifold",
  description:
    "Matching guesses to things: why taking the best pair first can be a bad deal, how the best total is found, and how a detector without anchors and without tidying up, DETR, is built on exactly this idea.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeMatch = `import numpy as np
from scipy.optimize import linear_sum_assignment

cost = np.array([[1, 2, 9, 9],
                 [2, 9, 9, 8],
                 [9, 9, 3, 4],
                 [9, 8, 4, 9]])

# the cheapest pair first, then the next one that is still free
left, total = cost.astype(float).copy(), 0
for _ in range(4):
    guess, thing = np.unravel_index(left.argmin(), left.shape)
    print(f"guess {guess + 1} takes {'ABCD'[thing]} for {cost[guess, thing]}")
    total += cost[guess, thing]
    left[guess, :] = left[:, thing] = np.inf
print("one after another:", total)

rows, cols = linear_sum_assignment(cost)
print("best total:", ["ABCD"[c] for c in cols], cost[rows, cols].sum())`;
const outMatch = `guess 1 takes A for 1
guess 3 takes C for 3
guess 2 takes D for 8
guess 4 takes B for 8
one after another: 20
best total: ['B', 'A', 'D', 'C'] 12`;

export default function WhoGetsWhichPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Who gets which box?</>}
        intro={<>The network makes a hundred guesses, and there are four things in the picture. Before you can tell it how good it was, you have to decide which guess was meant for which thing.</>}
      />

      <div className="lesson">
        <h2>A list without an order</h2>
        <p>
          A classifier has it easy: one picture, one answer, one loss. A detector gives a list of boxes. The truth is a list, too. But the two aren&rsquo;t in the same order, because there is no order. If the third guess fits the first thing perfectly, was it right or wrong?
        </p>
        <p>
          So first come up with pairs. For every guess and every thing, write down how badly they fit: how far apart the boxes are, plus how wrong the label is. That gives a table of costs. Now everybody gets one partner, and the total should be as small as possible.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>The obvious way: take the cheapest pair in the whole table, cross out both, take the next cheapest, and so on. How good is that?</>}
          options={["It always gives the best total", "It can cost far more than the best", "It’s always a little worse"]}
          nudge="Locked in. The lab starts with a table in which it goes wrong."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>Look at &ldquo;a trap&rdquo; with the best pair first. Who has to pay for it? Then try to find a better solution yourself before you press &ldquo;the best total&rdquo;.</>}
          insight={<>The first guess snaps up thing A for 1. But guess 2 had only one good choice, and that was A as well. It ends up with a cost of 8. If guess 1 takes B for 2, everybody is served well: 12 instead of 20.</>}
        >
          <WhoGetsWhichLab />
        </LabFrame>

        <h2>How to find the best total</h2>
        <p>
          With 4 guesses there are 4 &middot; 3 &middot; 2 &middot; 1 = 24 ways, so you can try them all. With 10 it&rsquo;s 3.6 million. There&rsquo;s a method that needs only about <em>n</em>&sup3; steps, the <strong>Hungarian algorithm</strong>. Its idea: subtracting the same number from a whole row doesn&rsquo;t change <em>who</em> should get what, because everybody in that row gets cheaper by the same amount. So it subtracts from rows and columns until there&rsquo;s a zero for everybody. You don&rsquo;t have to write it yourself:
        </p>
        <CodeBlock setup={""} fromScratch={codeMatch} />
        <CodeOutput>{outMatch}</CodeOutput>

        <h2>A detector built on it</h2>
        <p>
          <Link href={`${R}/look-once`} style={link}>Look once</Link> asks every place in the picture, gets several boxes for each thing, and then has to <Link href={`${R}/one-box-each`} style={link}>tidy up</Link>. With matching, you can do without both:
        </p>
        <ol>
          <li><strong>A fixed number of questions.</strong> A transformer gets the picture and, say, 100 learned questions. Each question comes back with one box or with &ldquo;nothing&rdquo;.</li>
          <li><strong>Match.</strong> In training, the 100 answers are matched with the 4 real things. The other 96 should have said &ldquo;nothing&rdquo;.</li>
          <li><strong>Learn.</strong> Each matched answer is pulled towards its thing. If two answers point at the same thing, only one of them is matched, and the other one is told off.</li>
        </ol>
        <p>
          The third point is the clever one. Because duplicates are punished during training, the questions learn to agree among themselves. Nobody has to tidy up afterwards. This detector is called <strong>DETR</strong>. It&rsquo;s simpler to build. The price: it takes much longer to train, since it has to find out by itself what an anchor box would have told it.
        </p>
        <Facts
          head={["", "Look once", "Ask and match (DETR)"]}
          rows={[
            ["who may report", "every place in the picture", "a fixed number of questions"],
            ["who belongs to which thing", "the place its middle falls into", "the cheapest matching"],
            ["several boxes for one thing", "sorted out afterwards", "not learned in the first place"],
            ["things close together", "may swallow each other when tidying up", "no problem in principle"],
          ]}
        />

        <Callout color={AQUA} title={<>Matching is everywhere</>}>
          Taxis and passengers, tasks and machines, pupils and schools, boxes in this picture and boxes in the last one. That last one is the <Link href={`${R}/follow-through-the-film`} style={link}>next page</Link>. Whenever &ldquo;the best first&rdquo; feels fair, check who gets the last pick.
        </Callout>

        <Quiz
          accent={AQUA}
          questions={[
            { q: "Guess 1 costs 3 with A and 4 with B. Guess 2 costs 3 with A and 10 with B. Which matching is best?", options: ["1 with A, 2 with B", "1 with B, 2 with A", "Both cost the same"], answer: 1, explain: "1–A and 2–B cost 13. 1–B and 2–A cost 7. Guess 2 has no good alternative to A, so guess 1 should give way." },
            { q: "Why can’t you simply compare the first guess with the first thing, the second with the second?", options: ["The lists have no natural order", "The network is too slow", "Boxes can’t be compared"], answer: 0, explain: "The same four boxes in another order are the same answer. The loss mustn’t depend on the order, and matching takes care of that." },
            { q: "Two answers of the network point at the same thing. What happens in training with one-to-one matching?", options: ["Both are rewarded", "One is matched, the other is told it should have said “nothing”", "Both are ignored"], answer: 1, explain: "That’s how the network learns to report each thing only once, so no tidying up is needed later." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "One box per thing", href: `${R}/one-box-each` }, { label: "Looking across (cross-attention)", href: "/learn/attention-and-transformers/looking-across" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/look-once", label: "Look once (YOLO)" }} next={{ href: "/learn/seeing-more/follow-through-the-film", label: "Follow it through the film" }} />
    </article>
  );
}
