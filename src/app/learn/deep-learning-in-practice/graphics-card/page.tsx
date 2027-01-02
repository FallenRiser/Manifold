import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WaitingCardLab } from "@/components/labs/WaitingCardLab";

export const metadata = {
  title: "A graphics card in the cloud — Manifold",
  description:
    "Why graphics cards are fast and when they aren't: thousands of small workers, the trip there and back, Amdahl's law with a slider, the one line that moves a model, how to measure time without fooling yourself, and a free card on Colab.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.serve as unknown as Record<string, number>;
const torchMove = `import torch, time

place = "cuda" if torch.cuda.is_available() else "cpu"      # works on every machine
model = model.to(place)                                      # once, before you make the optimiser

for x, y in loader:
    x, y = x.to(place, non_blocking=True), y.to(place, non_blocking=True)      # every batch
    ...

# How long does it really take?
def clock(work, times=20):
    work()                                                   # the first run doesn't count: things get set up
    if place == "cuda": torch.cuda.synchronize()             # wait until the card has finished
    start = time.perf_counter()
    for _ in range(times):
        work()
    if place == "cuda": torch.cuda.synchronize()
    return (time.perf_counter() - start) / times * 1000

for n in [64, 256, 1024, 4096]:
    a, b = torch.rand(n, n), torch.rand(n, n)
    on_cpu = clock(lambda: a @ b)
    a, b = a.to(place), b.to(place)
    print(f"{n:5} by {n:5}: processor {on_cpu:8.2f} ms, {place} {clock(lambda: a @ b):8.2f} ms")`;

export default function GraphicsCardPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>A graphics card in the cloud</>}
        intro={<>A card that&rsquo;s a hundred times as fast makes your training three times as fast. Nobody cheated. It was simply waiting for the pictures.</>}
      />

      <div className="lesson">
        <h2>Many slow workers beat a few fast ones</h2>
        <p>
          A processor has a handful of clever cores. Each can do anything, one thing after the other. A graphics card has thousands of simple ones, and all of them do <em>the same</em> to different numbers at the same time. That&rsquo;s useless for most programs. For a table times a table, it&rsquo;s perfect: every number of the result can be worked out on its own.
        </p>
        <p>
          You&rsquo;ve already seen the same effect in small. Two tables of 400 by 400, multiplied by loops in plain Python, would take about {(S["the same with loops, ms"] / 1000).toFixed(0)} seconds on my computer. The @ of PyTorch does it in {S["matrix, ms"].toFixed(1)} milliseconds, on one single core. It takes numbers in groups, and it takes them in an order that suits the memory. A graphics card carries this much further.
        </p>

        <h2>The trip costs time</h2>
        <p>
          The card has its own memory. Numbers must travel there before it can work with them, and the results must travel back. For large tables that&rsquo;s nothing compared with the work. For small ones, the trip takes longer than the work itself. So a card is wasted on a tiny network with tables of 64 by 64. The processor would be done before the parcel arrives.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>In each step, 30% of the time goes into loading and unpacking pictures, 70% into the network. You buy a card that makes the network 100 times as fast. How much faster is the whole training?</>}
          options={["About 100 times", "About 70 times", "About 3 times"]}
          nudge="Locked in. Set the lab to 70% and 100 times."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Leave the share at 70% and make the card faster and faster. When does it stop helping? Then add helpers for the loading. And at last, try a share of 98% without helpers.</>}
          insight={<>With 100 times the speed, the whole gets 3.3 times as fast, and even an endlessly fast card couldn&rsquo;t get beyond 3.3. The loading stays as slow as it was. With 4 helpers that load beside the network, it&rsquo;s 13 times. So look at the part that <em>doesn&rsquo;t</em> get faster. That&rsquo;s where the time goes in the end.</>}
        >
          <WaitingCardLab />
        </LabFrame>

        <MathBlock>{String.raw`\text{faster by} = \frac{1}{(1 - p) + p/s}\qquad \text{here: } \frac{1}{0.3 + 0.7/100} = 3.26`}</MathBlock>
        <p>
          p is the share of the time that the card can take over, and s is how much faster it does that part. This is <strong>Amdahl&rsquo;s law</strong>, from 1967, and it holds for every kind of speeding up, also for people.
        </p>

        <h2>One free card, please</h2>
        <p>
          You don&rsquo;t have to buy one. <strong>Google Colab</strong> lends you a card for some hours a day. Open a new notebook, choose <em>Runtime &rarr; Change runtime type</em>, take a GPU, and run this cell:
        </p>
        <CodeBlock fromScratch={torchMove} />
        <p>
          I don&rsquo;t show an output here, because your numbers depend on the card that you get. What you&rsquo;ll see is this: at 64 by 64, the processor holds its own or wins, and with every larger size the card pulls away.
        </p>
        <Callout color={CORAL} title="Why synchronize()?">
          <p style={{ marginBottom: 0 }}>
            Python only <em>hands over</em> the work to the card and goes straight on. If you stop the clock without waiting, you measure how long the handing over took. That has produced many wonderful and completely wrong tables. For the same reason, <code>loss.item()</code> in every step slows a training down: each time, Python has to wait for the card.
          </p>
        </Callout>

        <h2>Is the card busy?</h2>
        <Facts
          head={["You see (nvidia-smi)", "It means", "Do"]}
          rows={[["above 90% busy", "it’s working", "nothing. A faster card would really help now"], ["jumps between 0% and 100%", "it waits for data", "more helpers, smaller picture files, prepare the pictures beforehand"], ["10% busy", "the work is too small", "a larger batch, or stay on the processor"], ["memory full", "see the page after next", <Link key="a" href={`${R}/when-it-doesnt-fit`} style={link}>when it doesn’t fit</Link>]]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The error says: <em>expected all tensors to be on the same device</em>. What&rsquo;s the most likely reason?</>,
            options: ["The card is broken", "The model is on the card and the batch is still on the processor", "The batch is too large"],
            answer: 1,
            explain: <><code>model.to(place)</code> moves the model. But for a tensor, <code>x.to(place)</code> gives you a <em>copy</em>, and you have to keep it: <code>x = x.to(place)</code>. The second classic is a plain tensor inside the model that isn&rsquo;t registered as a <Link href={`${R}/layers-and-models`} style={link}>buffer</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Feeding the data", href: `${R}/feeding-the-data` }, { label: "Matrix multiplication", href: "/learn/math-foundations/matrix-multiplication" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/when-it-wont-learn", label: "When it won't learn" }} next={{ href: "/learn/deep-learning-in-practice/what-is-it-waiting-for", label: "What is it waiting for?" }} />
    </article>
  );
}
