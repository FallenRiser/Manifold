import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import B from "@/data/more/bestpath.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TrellisLab } from "@/components/labs/TrellisLab";

export const metadata = {
  title: "The best path through the labels — Manifold",
  description:
    "Hidden Markov models and the Viterbi algorithm: how to find the most likely whole path instead of the best label at each step, worked through by hand, and measured on 40,000 steps. With the link to the CRF on top of a network.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const D = B as unknown as { steps: number; right: Record<string, number>; "impossible per 200": Record<string, number> };
const WAY = ["the sensor alone", "each step, knowing all", "the best path"];
const codePath = `import numpy as np

states = ["asleep", "awake", "out"]
start = np.array([0.6, 0.4, 0.0])
change = np.array([[0.90, 0.10, 0.00],     # from asleep
                   [0.06, 0.82, 0.12],     # from awake
                   [0.00, 0.10, 0.90]])    # from out
explains = {"still": np.array([0.70, 0.25, 0.10]),
            "far away": np.array([0.10, 0.25, 0.65])}

def best_path(seen):
    score, back = start * explains[seen[0]], []
    for reading in seen[1:]:
        ways = score[:, None] * change         # from each state to each state
        back.append(ways.argmax(axis=0))       # the best way to get there
        score = ways.max(axis=0) * explains[reading]
    path = [score.argmax()]
    for step in reversed(back):
        path.insert(0, step[path[0]])
    return [states[s] for s in path], round(float(score.max()), 4)

print(best_path(["still", "far away"]))
print(best_path(["still", "far away", "far away"]))`;
const outPath = `(['asleep', 'asleep'], 0.0378)
(['awake', 'out', 'out'], 0.0046)`;

export default function BestPathPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>The best path through the labels</>}
        intro={<>A cat wears a noisy collar. For each minute you guess: asleep, awake or out. Every single guess is sensible, and together they say that the cat went out in its sleep.</>}
      />

      <div className="lesson">
        <h2>Two things you know</h2>
        <p>
          The last page put a label on every step, each for itself. But labels follow rules. A verb rarely follows a verb. A cat that&rsquo;s asleep has to wake up before it goes out. So you know two things, and you should use both:
        </p>
        <ul>
          <li><strong>What fits the reading?</strong> If the collar says &ldquo;still&rdquo;, the cat is asleep with a chance of 70 to 25 to 10 for asleep, awake and out.</li>
          <li><strong>What follows what?</strong> From one minute to the next, a sleeping cat stays asleep in 90% of cases and wakes up in 10%. It never goes straight out.</li>
        </ul>
        <p>
          A chain of states that you can&rsquo;t see, with a noisy reading for each, is called a <strong>hidden Markov model</strong>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Seven readings: still, still, still, <em>far away</em>, still, still, still. Where was the cat in the fourth minute?</>}
          options={["Out, the collar says so", "Asleep, the reading was wrong", "Awake"]}
          nudge="Locked in. That’s “one odd reading” in the lab. Compare both ways of deciding."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Look at &ldquo;one odd reading&rdquo; both ways. Then tap the fifth reading until it says &ldquo;far away&rdquo; too. How many of them does it take before the cat is believed to be out?</>}
          insight={<>One strange reading is overruled: the cat would have had to wake up, go out and come back, all within three minutes. With several in a row, the other story becomes the more likely one. And then even the minutes <em>before</em> are read differently, because the cat must have woken up first.</>}
        >
          <TrellisLab />
        </LabFrame>

        <h2>Don&rsquo;t try all paths</h2>
        <p>
          A path&rsquo;s chance is a product: the start, then for each step the change and how well it explains the reading. With 3 states and 7 steps there are <M>{r`3^7 = 2187`}</M> paths. With 100 steps, there are more than atoms in the universe.
        </p>
        <p>
          But here&rsquo;s the trick. Ask only: <em>what&rsquo;s the best path that ends here?</em> If the best path to &ldquo;out at 8:05&rdquo; passes through &ldquo;awake at 8:04&rdquo;, then its beginning must be the best path to &ldquo;awake at 8:04&rdquo;. So you only need one number for each state and step:
        </p>
        <MathBlock>{r`\text{best}(t, s) = \max_{r}\big[\text{best}(t-1, r)\cdot P(r \to s)\big]\cdot P(\text{reading}_t \mid s)`}</MathBlock>
        <p>
          That&rsquo;s the <strong>Viterbi algorithm</strong>. You&rsquo;ve met the idea already, in the table for <Link href="/learn/text-as-numbers/spellings" style={link}>comparing two spellings</Link>: solve the small questions first and keep the answers.
        </p>

        <h2>By hand</h2>
        <p>The readings are <strong>still</strong> and <strong>far away</strong>. At the start, the cat is asleep with 60% and awake with 40%.</p>
        <ol>
          <li><strong>First minute.</strong> Start times fit: asleep 0.6 &middot; 0.7 = 0.42, awake 0.4 &middot; 0.25 = 0.10, out 0.</li>
          <li><strong>Second minute, asleep.</strong> The best way there is from asleep: 0.42 &middot; 0.9 = 0.378. Times the fit for &ldquo;far away&rdquo;, 0.1: <strong>0.0378</strong>.</li>
          <li><strong>Second minute, awake.</strong> From asleep 0.42 &middot; 0.1 = 0.042, from awake 0.1 &middot; 0.82 = 0.082. The larger one times 0.25: <strong>0.0205</strong>.</li>
          <li><strong>Second minute, out.</strong> Only from awake: 0.1 &middot; 0.12 = 0.012. Times 0.65: <strong>0.0078</strong>.</li>
        </ol>
        <p>
          The best path is asleep, asleep. The collar was wrong. Now a third reading comes in, and it says <strong>far away</strong> again:
        </p>
        <Facts
          head={["Ends", "Best way there", "Times the fit", "Score"]}
          nums={[3]}
          rows={[
            ["asleep", "from asleep: 0.0378 · 0.9 = 0.0340", "· 0.10", "0.0034"],
            ["awake", "from awake: 0.0205 · 0.82 = 0.0168", "· 0.25", "0.0042"],
            [<strong key="o">out</strong>, "from out: 0.0078 · 0.9 = 0.0070", "· 0.65", <strong key="s">0.0046</strong>],
          ]}
        />
        <p>
          Now &ldquo;out&rdquo; wins. Follow the way back: out, before that out, before that <em>awake</em>. The third reading has changed what we believe about the first minute. That&rsquo;s why you may only read the path off at the very end.
        </p>
        <CodeBlock setup={""} fromScratch={codePath} />
        <CodeOutput>{outPath}</CodeOutput>

        <h2>Best path, or best at each step?</h2>
        <p>
          There&rsquo;s a second good way. For each step, add up the chances of <em>all</em> paths that pass through a state, and take the most likely state. I let 200 cats wander about for 200 minutes each, and compared:
        </p>
        <Facts
          head={["Way", "Minutes right", "Impossible steps in 200 minutes"]}
          nums={[1, 2]}
          rows={WAY.map((k) => [k === "each step, knowing all" ? "the likeliest state at each step, from all readings" : k, share(D.right[k]), D["impossible per 200"][k].toFixed(k === "the sensor alone" ? 0 : 0)])}
        />
        <p>
          Knowing the rules is worth a lot: from {share(D.right[WAY[0]])} to about three quarters. Between the other two, the difference is small. &ldquo;At each step&rdquo; gets slightly more minutes right, because that&rsquo;s what it aims for. The best path gives you one story that holds together. So ask what you need: many right labels, or one story you can tell.
        </p>

        <h2>On top of a network</h2>
        <p>
          Today, a recurrent network or a transformer says how well each label fits at each step. It has read the whole sentence, so it does that far better than a table. But it still decides step by step. Put a small table of &ldquo;what follows what&rdquo; on top, learn it together with the network, and take the best path at the end. That&rsquo;s a <strong>CRF</strong> layer, a conditional random field.
        </p>
        <p>It helps when the rules are strict, as with names that may span several words. When the network is large, it has learned the rules by itself, and the gain gets small.</p>
        <Callout color={BLUE} title={<>Where you meet it</>}>
          Matching the points of a GPS track to roads, finding genes in DNA, correcting errors in radio signals (that&rsquo;s what it was invented for in 1967), and recognising speech.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Why isn’t it enough to take the best label at each step?", options: ["It’s too slow", "The labels may not be allowed to follow each other", "It needs more data"], answer: 1, explain: "Each label may be the best for its reading, and the row as a whole impossible, such as “asleep, out”. The best path counts both, the fit and the changes." },
            { q: "4 states and 10 steps. How many changes does the Viterbi algorithm look at?", options: ["4¹⁰, about a million", "9 · 16 = 144", "40"], answer: 1, explain: "Between two steps there are 4 · 4 = 16 changes, and there are 9 gaps between 10 steps. All paths together would be 4¹⁰ = 1,048,576." },
            { q: "A new reading comes in at the end. Can that change the label of an earlier step?", options: ["No, the past is settled", "Yes, the best path to the new end may have another beginning"], answer: 1, explain: "In the example by hand, the third reading turned the first minute from asleep into awake. The scores of earlier steps don’t change, but which of them the best path uses does." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Labelling every step", href: `${R}/labelling` }, { label: "Greedy and beam search", href: `${R}/beam-search` }, { label: "The Markov property", href: "/learn/markov-decision-processes/the-markov-property" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/labelling", label: "Labelling every step" }} next={{ href: "/learn/recurrent-networks/no-timetable", label: "Labels without a timetable" }} />
    </article>
  );
}
