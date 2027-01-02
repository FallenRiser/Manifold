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
import { Facts } from "@/components/textDraw";
import { GateLab } from "@/components/labs/GateLab";

export const metadata = {
  title: "A memory you add to — Manifold",
  description:
    "The idea behind every gated network: keep the old value and add to it, instead of rewriting it. Why that lets the lesson through unchanged, and how two valves, one for keeping and one for writing, decide what a memory cell holds.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeAdd = `steps = 40

# 1. A plain cell. Its note stays near 0.9, held up by a memory weight of 1.64.
u, h = 1.64, 0.9
factor = u * (1 - h ** 2)                    # what one step back does to the slope
print("plain cell, one step back:   ", round(factor, 3))
print("plain cell, 40 steps back:   ", f"{factor ** steps:.1e}")

# 2. A memory that is only added to: c_new = c_old + something
factor = 1.0                                 # one more in the old memory is one more in the new one
print("adding memory, 40 steps back:", factor ** steps)

# 3. The same memory with a valve that keeps 95% at each step
factor = 0.95
print("keeping 95%, 40 steps back:  ", round(factor ** steps, 3))`;
const outAdd = `plain cell, one step back:    0.312
plain cell, 40 steps back:    5.5e-21
adding memory, 40 steps back: 1.0
keeping 95%, 40 steps back:   0.129`;

export default function AMemoryYouAddToPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>A memory you add to</>}
        intro={<>A plain network rewrites its whole note with every word. Imagine keeping a shopping list like that: copying it out from scratch each time you add an egg.</>}
      />

      <div className="lesson">
        <h2>The trouble with rewriting</h2>
        <p>
          The <Link href={`${R}/the-recurrent-cell`} style={link}>plain cell</Link> makes its new note by pushing the old one through a table and a squashing function. Everything goes through that mill, at every word, even if the word means nothing. To keep something, the network has to rebuild it exactly, again and again.
        </p>
        <p>
          And on the way back, the lesson goes through the same mill. Each step multiplies it by <M>{String.raw`u\,(1 - h^2)`}</M>. You&rsquo;ve seen the dilemma: if the note is firm, that factor is small, and the <Link href={`${R}/why-it-fades`} style={link}>lesson fades</Link>.
        </p>

        <h2>Add instead of rewriting</h2>
        <p>Now take a memory cell c that you don&rsquo;t rewrite. You only <strong>add</strong> to it:</p>
        <MathBlock>{String.raw`c_t = c_{t-1} + \text{something new}`}</MathBlock>
        <p>
          If nothing new comes, the memory is exactly what it was, without any effort. And what does one step back do to the slope? One more in the old memory is one more in the new memory. The factor is <strong>1</strong>. Forty steps back it&rsquo;s still 1.
        </p>
        <p>
          It&rsquo;s the same trick as with <Link href="/learn/architecture-design/skip-connections" style={link}>skip connections</Link> in deep networks, where a layer adds to what comes in instead of replacing it. The LSTM had it first, in 1997.
        </p>

        <h2>But not everything, always</h2>
        <p>
          A memory that only adds has two faults. It writes down everything, even &ldquo;the&rdquo; and &ldquo;near&rdquo;. And it never lets go: when a new sentence starts, the old subject is still in there. So it gets two valves:
        </p>
        <MathBlock>{String.raw`c_t = \underbrace{f_t}_{\text{keep?}}\cdot c_{t-1} + \underbrace{i_t}_{\text{write?}}\cdot \tilde c_t`}</MathBlock>
        <p>
          Both are numbers between 0 and 1. A valve at 1 is fully open, a valve at 0 is shut. <M>{String.raw`\tilde c_t`}</M> is the new content on offer. Try being the network yourself, with valves that are either open or shut:
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Eight numbers come in: 3, 7, 2, 9, 4, 1, 8, 5. You want the memory to end with exactly the 9. What do you do?</>}
          options={["Write only the 9 and keep it from there on", "Keep everything and write everything", "Shut all valves except the last"]}
          nudge="Locked in. The lab waits with all valves open."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Solve all four goals. For the 9, there&rsquo;s more than one way. Which way needs the fewest changes from &ldquo;everything open&rdquo;?</>}
          insight={<>To end with the 9, drop the old value at step 4, write the 9, and shut every write valve after it. What came before the 9 may be written or not, because the shut keep valve wipes it away. So &ldquo;forgetting&rdquo; isn&rsquo;t a weakness here. It&rsquo;s how you make room.</>}
        >
          <GateLab />
        </LabFrame>

        <h2>What it does for the lesson</h2>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeAdd} />
        <CodeOutput>{outAdd}</CodeOutput>
        <p>
          The plain cell holds its note firmly at 0.9, and after 40 steps nothing is left of the lesson. The adding memory passes it on whole. With a keep valve at 0.95, an eighth still arrives, and that&rsquo;s plenty.
        </p>
        <p>
          The important point is <em>who sets the valve</em>. In the plain cell, the factor is a side effect of the weights and the state. Here it&rsquo;s the valve itself. If the network needs something for a long time, it can learn to keep that valve open, and by the same act it opens the way for the lesson.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The keep valve is at 1 and the write valve is at 1, for a hundred steps, and the new content is always 0.5. What&rsquo;s in the memory?</>,
            options: ["Something between −1 and 1", "50", "0.5"],
            answer: 1,
            explain: <>A hundred times 0.5 is added and nothing is squashed. The memory cell may grow as large as it likes, so it can <em>count</em>. A plain cell can&rsquo;t, because its tanh is a lid.</>,
          }]}
        />

        <Callout color={BLUE} title="Who opens the valves?">
          <p style={{ marginBottom: 0 }}>
            In the lab, you did. In a network, each valve is a small layer of its own that looks at the current word and at what the cell has just shown. It learns when to open, from nothing but the mistakes at the end. That&rsquo;s the <Link href={`${R}/the-lstm`} style={link}>LSTM</Link>.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Skip connections", href: "/learn/architecture-design/skip-connections" }, { label: "Vanishing gradients", href: "/learn/optimisation/fading-gradients" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/keeping-and-finding", label: "Keeping is easy, finding is hard" }} next={{ href: "/learn/recurrent-networks/the-lstm", label: "The three gates of the LSTM" }} />
    </article>
  );
}
