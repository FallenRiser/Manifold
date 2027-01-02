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
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { LessonWindowLab } from "@/components/labs/LessonWindowLab";

export const metadata = {
  title: "Cutting long sequences — Manifold",
  description:
    "Truncated backpropagation through time: carry the state on, but stop the lesson after a few steps. What it saves, what the books say it costs, and a test with a surprise: networks that learn a clue from outside the window.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.cut as unknown as Record<string, { mean: number; starts: number[] }>;
const codeCut = `rng = np.random.default_rng(0)
w, u, target = 0.6, 0.95, 1.0
x = rng.normal(size=200)                          # a long text: 200 steps

def slope_of_u(back):
    h = [0.0]
    for value in x:
        h.append(np.tanh(w * value + u * h[-1]))  # the state runs through the whole text
    slope, total, kept = h[-1] - target, 0.0, 0
    for t in range(len(x), max(0, len(x) - back), -1):
        inside = slope * (1 - h[t] ** 2)
        total += inside * h[t - 1]
        slope = inside * u
        kept += 1
    return total, kept

for back in [1, 3, 10, 30, 200]:
    total, kept = slope_of_u(back)
    print(f"lesson of {back:3} steps: slope {total:.6f}, states to keep: {kept}")`;
const outCut = `lesson of   1 steps: slope 0.760957, states to keep: 1
lesson of   3 steps: slope 1.196820, states to keep: 3
lesson of  10 steps: slope 1.332819, states to keep: 10
lesson of  30 steps: slope 1.335187, states to keep: 30
lesson of 200 steps: slope 1.335187, states to keep: 200`;

export default function CuttingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Cutting long sequences</>}
        intro={<>To learn from a book of 100,000 words, you&rsquo;d have to keep 100,000 states and walk all the way back, for a single step. So people cut the lesson short. What gets lost?</>}
      />

      <div className="lesson">
        <h2>The memory bill</h2>
        <p>
          For the <Link href={`${R}/through-time`} style={link}>way back through time</Link>, you need the state of every step. With 512 numbers for each state and 64 texts at once, a stretch of 10,000 words takes 1.3 gigabytes, for one layer. And after all that reading and going back, you&rsquo;ve taken <em>one</em> step.
        </p>
        <p>So long texts are cut into stretches, say of 100 words. But if every stretch starts with an empty note, the network never learns that a story goes on. The trick is to cut only one of the two directions:</p>
        <ul>
          <li><strong>Forwards, nothing is cut.</strong> The state at the end of one stretch is the beginning of the next.</li>
          <li><strong>Backwards, the lesson stops</strong> at the beginning of the stretch. What happened before is treated as given.</li>
        </ul>
        <p>That&rsquo;s called <strong>truncated backpropagation through time</strong>. The network can still <em>carry</em> something across the border. It just isn&rsquo;t told how well it did that.</p>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeCut} />
        <CodeOutput>{outCut}</CodeOutput>
        <p>
          Here the slope is worked out with lessons of different lengths. After 10 steps back, hardly anything changes any more, because the lesson <Link href={`${R}/why-it-fades`} style={link}>has faded</Link> anyway. A lesson of 30 steps gives the same slope as one of 200, and it needs 30 states instead of 200.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A clue stands 21 steps before the question. The network is only ever told about the last 5 steps. Can it learn to use the clue?</>}
          options={["No, that step never hears about the mistake", "Only a little better than guessing", "Yes"]}
          nudge="Locked in. The measured answer is in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with a clue 21 steps back and a lesson of 5 steps. The clueMake the lesson short, so that &ldquo;dog&rdquo; no longer hears about the mistake. Then choose how far back the clue lies, and look at what networks trained that way really achieved.rsquo;s own step hears nothing. What did the networks achieve all the same? Then move the clue further away, and make the lesson shorter and longer.</>}
          insight={<>With a clue 21 steps back and a lesson of only 5 steps, the network gets 100% right, from every start. The step that read the clue was never told anything. At 41 steps it works from about half of the starts, and at 81 from none. A lesson of a single step teaches nothing at any distance. So the window isn&rsquo;t a wall. It&rsquo;s a question of how faint the trace is.</>}
        >
          <LessonWindowLab />
        </LabFrame>

        <h2>What the books say, and what I measured</h2>
        <p>
          The usual sentence is: &ldquo;with truncation, a network can&rsquo;t learn anything that lies further back than the window.&rdquo; It sounds obvious. The step that read the clue is never told that it mattered. So I tested it. The job: remember one of 8 symbols through a number of random ones. A guess gets 12%. Best of two step sizes, mean of five starts:
        </p>
        <Facts
          head={["The lesson goes back", "clue 21 steps back", "41", "81"]}
          nums={[1, 2, 3]}
          rows={([["1 step", "1"], ["5 steps", "5"], ["20 steps", "20"], ["all the way", "0"]] as const).map(([n, k]) => [n, ...["20", "40", "80"].map((lag) => (C[`GRU ${lag} ${k}`] ? share(C[`GRU ${lag} ${k}`].mean) : "–"))])}
        />
        <p>
          Look at the first column. Told only about the last 5 steps, the GRU learned a clue from 21 steps back, every time. And look at the second: with 41 steps, a lesson of 5 is about as good as a lesson of 41. All three work from some starts and fail from others. So the usual sentence is wrong as it stands. It becomes right only when the clue is far enough away, here at 81 steps, or when the lesson is so short that it teaches nothing about holding on.
        </p>

        <h2>How is that possible?</h2>
        <p>
          Two things work together. First, the state still carries a <em>trace</em> of the clue, even in an untrained network, a faint one. Second, all steps share the same weights. When the last 5 steps learn &ldquo;hold on to whatever tells the symbols apart&rdquo;, the same weights are at work at step 1. So holding on over the last few steps means holding on over all of them.
        </p>
        <p>
          It&rsquo;s a bit like learning to carry a full glass. You practise the last five metres before the table. That skill also gets you through the forty before them.
        </p>
        <p>
          It works as long as there&rsquo;s a trace to strengthen. The further away the clue, the fainter the trace, and at some distance nothing is left. The plain network shows it: its trace is already gone after 21 steps, and with a lesson of 5 steps it reaches {share(C["RNN 20 5"].mean)}.
        </p>

        <h2>What to do in practice</h2>
        <Facts
          head={["Question", "Answer"]}
          rows={[
            ["How long should the lesson be?", "As long as you can afford, usually 50 to 200 steps. Longer than the distances that matter most in your data"],
            ["Carry the state on?", "Yes, if the next stretch really continues the last one. Set it to zero where a new text begins"],
            ["Cut where?", "Not always at the same places. Otherwise the same pairs of words are separated every time"],
            ["Does it work in batches?", "Yes, but text 1 of the next batch must continue text 1 of the last one. Shuffled batches and carried states don’t go together"],
          ]}
        />
        <p>
          In PyTorch, one line does it: <code>state = state.detach()</code> between two stretches. It keeps the numbers and forgets how they were made. If you leave it out, the program drags the history of the whole text along, gets slower with every step, and finally runs out of memory.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You carry the state on from batch to batch, but your batches are shuffled. What happens?</>,
            options: ["Nothing bad, the state is only a start", "Each text begins with the note of a completely different text", "The program crashes"],
            answer: 1,
            explain: <>The network learns that its note at the beginning is nonsense, and to ignore it. Either keep the order, or start every stretch with an empty note.</>,
          }]}
        />

        <Backlinks items={[{ label: "Backpropagation through time", href: `${R}/through-time` }, { label: "The memory bill of backpropagation", href: "/learn/backpropagation/the-memory-bill" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/a-small-engine", label: "A small engine that trains anything" }} next={{ href: "/learn/recurrent-networks/different-lengths", label: "Sentences of different lengths" }} />
    </article>
  );
}
