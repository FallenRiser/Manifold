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
import { ServeLab } from "@/components/labs/ServeLab";

export const metadata = {
  title: "Outside Python — Manifold",
  description:
    "From notebook to service: what belongs in the package besides the weights, freezing a model so that it runs without your code, answering many requests together and what waiting costs, and what to write down once it's in use.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.serve as unknown as { sizes: number[]; ms: number[] };
const ms = (n: number) => S.ms[S.sizes.indexOf(n)];
const codeExport = `import torch
from torch import nn

class Service(nn.Module):
    "everything between the raw picture and the answer, in one piece"
    def __init__(self, model, mean, spread, names):
        super().__init__()
        self.model, self.names = model, names
        self.register_buffer("mean", torch.tensor(mean))
        self.register_buffer("spread", torch.tensor(spread))

    def forward(self, raw):                                  # whole numbers from 0 to 16, as they come from the scanner
        x = (raw.float() / 16 - self.mean) / self.spread
        return torch.softmax(self.model(x.flatten(1)), dim=1)

torch.manual_seed(0)
service = Service(nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10)), 0.305, 0.376, list("0123456789")).eval()

example = torch.randint(0, 17, (2, 8, 8))
batch = torch.export.Dim("batch", min=1, max=1024)
frozen = torch.export.export(service, (example,), dynamic_shapes=({0: batch},))      # a plan without your Python code

other = torch.randint(0, 17, (5, 8, 8))                      # another batch size
print("same answers:", torch.allclose(service(other), frozen.module()(other)))
print("operations in the plan:", sum(n.op == "call_function" for n in frozen.graph.nodes))`;
const outExport = `same answers: True
operations in the plan: 10`;

export default function OutsidePythonPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Outside Python</>}
        intro={<>Your network answers in 0.2 milliseconds. Under load, people wait ten seconds. What has gone wrong between the two?</>}
      />

      <div className="lesson">
        <h2>Pack everything that belongs to it</h2>
        <p>
          On the page about <Link href={`${R}/somebody-elses-model`} style={link}>other people&rsquo;s models</Link>, you saw what happens if the preparation isn&rsquo;t the same as in training. Now <em>you</em> are the other people. So don&rsquo;t hand over just the network. Hand over one piece that takes the raw picture and gives the answer, with the mean and the spread inside.
        </p>
        <CodeBlock fromScratch={codeExport} />
        <CodeOutput>{outExport}</CodeOutput>
        <p>
          <code>torch.export</code> runs the model once, writes down every operation, and makes a <strong>plan</strong> of it. The plan needs neither your classes nor your files, and it can be translated for phones, browsers and servers. A common format for that is <strong>ONNX</strong>, which many programs in many languages can run. One warning: an <code>if</code> that depends on the <em>numbers</em> in the tensor can&rsquo;t be written into such a plan. Only the way that was taken gets recorded, or the export fails.
        </p>

        <h2>Alone or together?</h2>
        <p>
          On one core of my computer, a network with {big(64 * 512 + 512 + 2 * (512 * 512 + 512) + 5130)} weights answers a single picture in {ms(1).toFixed(2)} ms. For 64 pictures at once, it takes {ms(64).toFixed(1)} ms, that&rsquo;s {(ms(64) / 64).toFixed(3)} each. Much of the time is spent on starting, not on calculating. On a graphics card, the difference is far larger still.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>10,000 requests come in every second, one every tenth of a millisecond. One answer takes {ms(1).toFixed(2)} ms. What happens if you serve them one by one?</>}
          options={["Everybody waits 0.2 ms", "Everybody waits a bit longer, perhaps 1 ms", "The queue gets longer and longer, without end"]}
          nudge="Locked in. Set the lab to about 10,000."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Turn up the requests until the bar turns red. Then allow it to answer several together. How many do you need until it&rsquo;s green again? At last, move the longest waiting time. Whom does it help, and whom does it hurt?</>}
          insight={<>One by one, this machine manages about {big(Math.round(1000 / ms(1) / 100) * 100)} answers a second, in batches of 64 about {big(Math.round(64000 / ms(64) / 1000) * 1000)}. So under load, waiting for others makes <em>everybody</em> faster, because the alternative is an endless queue. With few requests it&rsquo;s the reverse: nobody else comes, and the waiting is wasted.</>}
        >
          <ServeLab />
        </LabFrame>

        <h2>Report the slow ones</h2>
        <p>
          &ldquo;On average 20 ms&rdquo; sounds good. But if every twentieth request takes a second, then a page that asks ten times is slow in 4 of 10 cases, because <M>{String.raw`1 - 0.95^{10} = 0.40`}</M>. So always look at the slowest 5% and the slowest 1% as well. They have names: p95 and p99.
        </p>

        <h2>When it&rsquo;s running</h2>
        <Facts
          head={["Write down", "So that you notice"]}
          rows={[
            ["the mean and the spread of the inputs, every day", "when a camera or a form has changed"],
            ["how often each class is predicted", "when it suddenly says only “other”"],
            ["how sure it is, on average", "when it meets things that it has never seen"],
            ["a hundred answers a week, checked by a person", "the only thing that really measures whether it’s still good"],
            ["the version of the model with each answer", "which one was to blame"],
          ]}
        />
        <p>And keep the old version ready. If the new one is worse, you want to go back with one move, not with a night shift. Even better: let the new one run beside the old one for a week, without showing its answers to anybody, and compare.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The test in the notebook gave 96%. In the service, the same pictures give 91%. The weights are the same. What do you suspect?</>,
            options: ["The server calculates less exactly", "The pictures are prepared differently, for example made smaller with another method", "Bad luck"],
            answer: 1,
            explain: <>Same weights and same pictures must give the same answers, except for the last digits. Take <em>one</em> picture, save what goes into the network on both sides, and subtract the two. The difference shows you the fault.</>,
          }]}
        />

        <Backlinks items={[{ label: "Somebody else's model", href: `${R}/somebody-elses-model` }, { label: "Trimming a network", href: `${R}/trimming` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/trimming", label: "Trimming a network" }} next={{ href: "/learn/deep-learning-in-practice/the-checklist", label: "The checklist" }} />
    </article>
  );
}
