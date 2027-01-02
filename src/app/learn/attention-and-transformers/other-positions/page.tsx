import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HowFarLab } from "@/components/labs/HowFarLab";

export const metadata = {
  title: "Learned, relative and rotary positions — Manifold",
  description:
    "Four ways of telling a transformer where a word stands: a learned vector for each place, waves, a fixed penalty for distance, and turning queries and keys. How each works, and how far each carries beyond the lengths seen in training.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const O = facts.order as unknown as { ks: number[] } & Record<string, { mean: number[]; low: number[] }>;
const at = (k: string, n: number) => O[k].mean[O.ks.indexOf(n)];
const F = facts.front as unknown as { "words before": number[] } & Record<string, { mean: number[]; low: number[] }>;
const NAME = { learned: "learned", waves: "waves", slope: "fixed fall", turn: "turning" } as const, WAYS = ["learned", "waves", "slope", "turn"] as const;
const codeTurn = `rng = np.random.default_rng(0)

def turn(v, place):
    "turn each pair of numbers by an angle that grows with the place"
    out = v.copy()
    for i in range(0, len(v), 2):
        angle = place * 1000 ** (-i / len(v))
        a, b = v[i], v[i + 1]
        out[i] = a * np.cos(angle) - b * np.sin(angle)
        out[i + 1] = a * np.sin(angle) + b * np.cos(angle)
    return out

query, key = rng.normal(size=8), rng.normal(size=8)
print("score without places:", round(query @ key, 4))
for p, q in [(5, 2), (105, 102), (5, 4)]:
    score = turn(query, p) @ turn(key, q)
    print(f"query at {p:3}, key at {q:3}: {score:.4f}   ({p - q} apart)")`;
const outTurn = `score without places: -1.468
query at   5, key at   2: -1.4690   (3 apart)
query at 105, key at 102: -1.4690   (3 apart)
query at   5, key at   4: -1.6628   (1 apart)`;

export default function OtherPositionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Learned, relative and rotary positions</>}
        intro={<>Train on short sentences, use on long ones. The waves were meant to allow that. I tested four kinds of marks at three times the distance they were trained on. The most famous one came last.</>}
      />

      <div className="lesson">
        <h2>Four answers to one question</h2>
        <h3>1. Learn a vector for each place</h3>
        <p>
          The simplest idea: a table with one row for place 1, one for place 2, and so on, filled in by training like the word vectors. GPT-2 did it this way. It has a hard limit: if the table has 1,024 rows, there&rsquo;s nothing for word 1,025. And a row that was rarely used in training is hardly better than chance.
        </p>
        <h3>2. Waves</h3>
        <p>The marks from the <Link href={`${R}/waves`} style={link}>last page</Link>. Nothing to learn, and defined everywhere.</p>
        <h3>3. A fixed fall with distance</h3>
        <p>
          Don&rsquo;t mark the places at all. Instead, take something away from each score, the more the further apart the two words are:
        </p>
        <MathBlock>{String.raw`\text{score}_{ij} = \frac{q_i\cdot k_j}{\sqrt d} - m\cdot|i - j|`}</MathBlock>
        <p>Each head has its own m, so some look near and some look far. It&rsquo;s known as <em>ALiBi</em>. The idea behind it: near words usually matter more.</p>
        <h3>4. Turn the queries and keys</h3>
        <p>
          Take each query and each key and <strong>turn it</strong>, pair of numbers by pair of numbers, by an angle that grows with its place. If the query and the key are turned by nearly the same angle, their dot product hardly changes. What&rsquo;s left in the score is only the <em>difference</em> of the two angles, so the distance. That&rsquo;s called <strong>RoPE</strong>, rotary positions, and most large language models use it today.
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeTurn} />
        <CodeOutput>{outTurn}</CodeOutput>
        <p>Places 5 and 2 give the same score as places 105 and 102. Three apart is three apart. Places 5 and 4 give another one.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>All four have two layers and were trained on sentences with up to 8 nouns between subject and verb. Now there are 24. The subject is still always the first noun. Which will still find it?</>}
          options={["All four, the task is the same", "The two that know only distances, falling and turning", "All except the turning ones"]}
          nudge="Locked in. Move the slider in the lab to the right."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>First stay in the shaded region: are there differences? Then go out to 12, 16 and 24 nouns, once with one layer and once with two. Which kind falls first, and which holds best?</>}
          insight={<>Inside the shaded region, two layers get everything right with any kind of marks. One layer with a fixed fall fails even there, because a head that sees less and less with distance can&rsquo;t look at a word that&rsquo;s far away. Further out, with 24 nouns, three of the four still get nearly everything. Only the turning ones fall to {share(at("turn 2", 24))}, close to guessing.</>}
        >
          <HowFarLab />
        </LabFrame>

        <h2>Read the table with care</h2>
        <Facts
          head={["Two layers, right verbs with", "8 nouns", "12", "16", "24"]}
          nums={[1, 2, 3, 4]}
          rows={WAYS.map((k) => [NAME[k], ...[8, 12, 16, 24].map((n) => share(at(`${k} 2`, n)))])}
        />
        <p>
          Learned marks win, with 100%. That&rsquo;s odd, since the marks for the far places were never trained. They&rsquo;re still the random numbers from the start. So why does it work? Because in this task the subject <em>always stands at place 2</em>. The network only has to learn &ldquo;look at place 2&rdquo;, and that mark was trained in every sentence. The test is easier than it looks.
        </p>
        <p>
          So I made it harder. In the second test, up to 12 other words come <em>before</em> the sentence, a different number each time. Now the subject can stand anywhere. After training, I put up to 96 words in front:
        </p>
        <Facts
          head={["Two layers, words in front", ...F["words before"].map(String)]}
          nums={[1, 2, 3, 4, 5]}
          rows={WAYS.map((k) => [NAME[k], ...F[k].mean.map((v) => share(v))])}
        />
        <p>
          The picture changes. The learned marks and the waves now lose, because places that they never saw in training come into play. Only the fixed fall stays at 100%. It knows no places at all, only distances, and the distances in this test are the same as in training. And the turning marks? They know only distances as well, but with many words, there are suddenly many <em>new</em> distances to all the words in front, with angles that no head has ever met.
        </p>
        <p>
          The lesson isn&rsquo;t &ldquo;take the fixed fall&rdquo;. These are tiny networks and a toy task. The lesson is that <strong>no kind of marks carries further by itself</strong>. What carries depends on what the task needs, a fixed place or a distance, and on what came up in training. Whoever tells you that their marks work for any length should show you a test.
        </p>

        <h2>Which one should you take?</h2>
        <ul>
          <li><strong>Fixed length, small model:</strong> learned marks. Nothing is simpler, and inside the trained range they&rsquo;re as good as anything.</li>
          <li><strong>Anything larger:</strong> turning. It adds no weights, every library has it, and within the trained lengths it works very well. Beyond them, see above.</li>
          <li><strong>Longer texts than in training:</strong> none of them for free. Models that read very long texts are trained further on long texts, often with the angles turned more slowly, so that distances look smaller than they are.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why does RoPE turn queries and keys, but not values?</>,
            options: ["To save time", "Because the place should decide who is found, not change what they say", "Because values are longer"],
            answer: 1,
            explain: <>The scores are made from queries and keys. A value that was turned by its place would arrive in a different form each time, and the next layer would have to undo that.</>,
          }]}
        />

        <Backlinks items={[{ label: "Waves as positions", href: `${R}/waves` }, { label: "Rotations keep lengths", href: "/learn/math-foundations/orthogonal-matrices" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/waves", label: "Waves as positions" }} next={{ href: "/learn/attention-and-transformers/the-other-half", label: "The other half: feed-forward" }} />
    </article>
  );
}
