import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import Wt from "@/data/more/waiting.json";
import { Facts } from "@/components/textDraw";
import { WhoWaitsLab } from "@/components/labs/WhoWaitsLab";

export const metadata = {
  title: "What is it waiting for? — Manifold",
  description:
    "Finding the slow part of a training run before you repair anything: two tests without any tool, a stopwatch per part, the sum behind helpers in the background, and a preparation that got 200 times faster without a new computer.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const D = Wt as unknown as Record<string, number>;
const slow = D["prepare, one by one"], fast = D["prepare, all at once"], medium = D["learn, medium"], small = D["learn, small"];
const showWatch = `import time

spent = {"prepare": 0.0, "learn": 0.0}
mark = time.perf_counter()

for x, y in loader:                          # the loader works until x and y are there
    now = time.perf_counter(); spent["prepare"] += now - mark; mark = now

    loss = learn(model, x, y)                # forward, backward, step
    # with a graphics card, wait here until it has really finished:
    # torch.cuda.synchronize()

    now = time.perf_counter(); spent["learn"] += now - mark; mark = now

for part, seconds in spent.items():
    print(f"{part:8} {seconds:7.1f} s  {seconds / sum(spent.values()):4.0%}")`;

export default function WaitingForPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>What is it waiting for?</>}
        intro={<>Training is too slow, so you rent a card that&rsquo;s twice as fast. And it takes exactly as long as before. The card wasn&rsquo;t the problem.</>}
      />

      <div className="lesson">
        <h2>Two tests that need no tool</h2>
        <p>
          A step of training consists of two jobs. Somebody <strong>prepares</strong> a batch: read files, unpack, cut, turn, stack. And somebody <strong>learns</strong> from it: forward, backward, step. Before you make anything faster, find out which of the two is slow.
        </p>
        <ol>
          <li><strong>Always the same batch.</strong> Prepare one batch, keep it, and train on it 100 times. Now there&rsquo;s no preparing. If that&rsquo;s much faster than before, the learning isn&rsquo;t your problem.</li>
          <li><strong>Only preparing.</strong> Run through the loader once and do nothing with the batches. If that takes nearly as long as the whole training, you&rsquo;ve found it.</li>
        </ol>
        <p>Two minutes, two numbers, and you know where to look.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A batch of {D.batch} small pictures is placed, turned and lightened, pixel by pixel in Python. It takes {slow.toFixed(0)} ms. The network needs {medium.toFixed(0)} ms to learn from it. How much of the time is the network busy?</>}
          options={["About 14%", "About half", "About 85%"]}
          nudge="Locked in. That’s how the lab starts."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Add helpers one by one until the network never waits. How many do you need? Then go back to none, and prepare all 64 at once. At last, take the small network.</>}
          insight={<>Row by row, it takes seven helpers to keep the network busy. Written so that all 64 are done at once, one is plenty, and hardly anybody would notice if there were none: {fast.toFixed(1)} ms instead of {slow.toFixed(0)}. The cheapest speed there is, is a better loop.</>}
        >
          <WhoWaitsLab />
        </LabFrame>

        <h2>The sum behind it</h2>
        <p>
          Without helpers, the two times add up. With <M>{r`n`}</M> helpers in the background, a batch is ready every <M>{r`\text{prepare}/n`}</M>, and the slower of the two sets the pace:
        </p>
        <MathBlock>{r`\text{time per batch} = \max\!\left(\frac{\text{prepare}}{n},\ \text{learn}\right)`}</MathBlock>
        <p>
          So you need at least <M>{r`n = \text{prepare}/\text{learn}`}</M>, here {slow.toFixed(0)} / {medium.toFixed(0)} = {(slow / medium).toFixed(1)}, so seven. More than that only costs memory. And with the small network, which needs {small.toFixed(1)} ms, no number of helpers will do.
        </p>

        <h2>A stopwatch in the loop</h2>
        <CodeBlock fromScratch={showWatch} />
        <p>
          The line in the middle matters. A graphics card takes orders and says &ldquo;done&rdquo; before it <em>is</em> done. Without waiting for it, its work is charged to whoever comes next. That&rsquo;s how people come to believe that printing the loss takes 80% of the time.
        </p>
        <p>
          For more detail there&rsquo;s a <strong>profiler</strong>. It writes down every single operation with its time, and PyTorch has one built in. Read its list from the top and stop after three lines. The rest isn&rsquo;t worth your while.
        </p>

        <h2>The usual suspects</h2>
        <Facts
          head={["What you find", "What to do"]}
          rows={[
            ["a loop over pixels or rows in Python", "let NumPy or PyTorch do it for the whole batch"],
            ["thousands of tiny files", "pack them into a few large ones. Opening a file takes longer than reading it"],
            ["large photos that are shrunk every time", "shrink them once and save them"],
            ["the loss is fetched and printed at every step", "every 50 steps. Each time, the card has to stop and wait"],
            ["a new shape in every batch", "sort texts by length, so that similar ones go together"],
            ["the card is busy, but its memory is half empty", "a larger batch, if the learning allows it"],
          ]}
        />
        <Callout color={CORAL} title={<>Repair the largest part, then measure again</>}>
          If preparing takes 86% of the time and learning 14%, then a network that&rsquo;s twice as fast saves you 7%. Preparing twice as fast saves 43%. After each repair another part is the largest, so start from the top. And stop when it&rsquo;s fast enough. Your own hours are part of the bill as well.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "Preparing takes 90 ms, learning 30 ms. How many helpers at least, so that the network never waits?", options: ["2", "3", "9"], answer: 1, explain: "90 / 3 = 30 ms, exactly as long as learning. In real life, take one more, since times vary." },
            { q: "Training on one and the same batch is ten times as fast as normal training. What follows?", options: ["The network is too large", "Preparing the batches is the brake", "The batch is too small"], answer: 1, explain: "The only thing you’ve taken away is the preparing. So nine tenths of the time went there." },
            { q: "The stopwatch says that computing takes 1 ms and printing the loss 200 ms. What’s probably true?", options: ["Printing is very slow", "The card was still computing, and printing had to wait for the result", "The clock is broken"], answer: 1, explain: "Orders to the card come back at once. The first thing that needs the result pays for all the waiting. Wait for the card before you read the clock." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Feeding the data", href: `${R}/feeding-the-data` }, { label: "A graphics card in the cloud", href: `${R}/graphics-card` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/graphics-card", label: "A graphics card in the cloud" }} next={{ href: "/learn/deep-learning-in-practice/half-the-digits", label: "Half the digits, twice the speed" }} />
    </article>
  );
}
