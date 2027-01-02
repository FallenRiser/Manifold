import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The deep learning checklist — Manifold",
  description:
    "From the empty notebook to a running service on one page: what to check before, during and after training, what each forgotten step costs in our measurements, a plan for the first day, and one minute for the interview.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.loop as unknown as Record<string, { right: number }>;
const F = facts.resume as unknown as Record<string, Record<string, { right: number }>>;
const P = facts.prepare as unknown as Record<string, { mean: number }>;
const lost = (a: number, b: number) => ((a - b) * 100).toFixed(1);

export default function TheChecklistPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>The checklist</>}
        intro={<>Pilots with twenty years of experience still read their list aloud before every start. Not because they&rsquo;re stupid. Because they know what forgetting costs.</>}
      />

      <div className="lesson">
        <h2>Before the first long run</h2>
        <ol>
          <li><strong>A simple rival has a score.</strong> Most frequent class, nearest neighbour, a straight line. Without it, you don&rsquo;t know whether 80% is good.</li>
          <li><strong>I&rsquo;ve looked at a batch</strong>, with labels, exactly as the network gets it.</li>
          <li><strong>The split follows what belongs together:</strong> people, days, devices.</li>
          <li><strong>The shapes before the loss are printed</strong>, and an <code>assert</code> guards them.</li>
          <li><strong>The loss starts at the logarithm of the number of classes.</strong></li>
          <li><strong><Link href={`${R}/one-batch-first`} style={link}>One batch</Link> gets learned by heart.</strong></li>
          <li><strong>I&rsquo;ve worked out</strong> on paper how long it takes and <Link href={`${R}/by-hand`} style={link}>whether it fits</Link>.</li>
        </ol>

        <h2>While it&rsquo;s running</h2>
        <ol>
          <li><strong>Loss on training and on new data</strong>, both in one picture.</li>
          <li><strong>The step size</strong>, printed. Does the schedule do what I meant?</li>
          <li><strong>The length of the slope.</strong> Calm, or with spikes?</li>
          <li><strong>A checkpoint</strong> with weights, optimiser, schedule and step number. And I&rsquo;ve tried once whether I can really <Link href={`${R}/saving`} style={link}>carry on</Link> from it.</li>
          <li><strong>One change for each run</strong>, and a line in the notebook.</li>
        </ol>

        <h2>Before I tell anybody</h2>
        <ol>
          <li><strong>Several seeds</strong>, mean and spread. For the rival as well.</li>
          <li><strong><code>eval()</code> and <code>no_grad()</code></strong> are in the test.</li>
          <li><strong>The test data was used once.</strong> Not to choose anything.</li>
          <li><strong>I&rsquo;ve looked at the fifty worst mistakes.</strong></li>
          <li><strong>Somebody else can run it again:</strong> versions, seed, settings, data.</li>
        </ol>

        <h2>What forgetting costs</h2>
        <p>These are the slips from this track, all measured on the same little digits:</p>
        <Facts
          head={["Forgotten", "Points lost", "Error message?"]}
          nums={[1]}
          rows={[
            ["shuffle", lost(L.right.right, L["in order"].right), "none"],
            ["the schedule, after a break (SGD)", lost(F.SGD["no stop"].right, F.SGD["schedule forgotten"].right), "none"],
            ["to scale the inputs of a finished model", lost(P["as in training"].mean, P["not shifted and scaled"].mean), "none"],
            ["eval() in the test", lost(L.right.right, L["not switched to test"].right), "none"],
            ["zero_grad()", lost(L.right.right, L["never emptied"].right), "none"],
          ]}
        />
        <p>Look at the last column. That&rsquo;s the reason for the list.</p>

        <h2>The first day of a project</h2>
        <Facts
          head={["Time", "Do", "Not yet"]}
          rows={[["morning", "look at data, find the split, choose the measure, build the rival", "think about networks"], ["noon", "the smallest network that could work, one batch by heart", "tune anything"], ["afternoon", "all the data, three step sizes, first honest number", "a larger network"], ["evening", "look at the mistakes, write down three ideas in order", "start all three at once"]]}
        />

        <DecisionPoint
          accent={CORAL}
          question={<>It&rsquo;s Friday, five o&rsquo;clock. Your new network beats the old one by 0.4 points, one run each. The boss wants to go live today. What do you say?</>}
          options={[
            { label: "Go, better is better", verdict: "miss", response: "0.4 points from one run each is weather. And if something goes wrong on Friday evening, you’ll spend the weekend with it." },
            { label: "Four more runs over the weekend, on Monday the new one runs silently beside the old one", verdict: "best", response: "By Monday you know whether the 0.4 are real. And silently running along shows you whether it works on real requests, with no risk to anybody." },
            { label: "Never, first a thorough study", verdict: "close", response: "Careful, but nobody will wait three months for 0.4 points. A plan with a date is better than a no." },
          ]}
        />

        <Callout color={CORAL} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;First I make sure there&rsquo;s a simple baseline and a clean split. Then I check that the loss starts at log of the number of classes, and that the model can overfit a single batch. If it can&rsquo;t, the fault is in the code: shapes, a cut gradient, the order in the loop. If it can, I train on everything with AdamW, warm-up and cosine, try three step sizes, and compare training with validation. For memory, I use mixed precision first, then gradient accumulation, then checkpointing. I report the mean over several seeds. And before it goes live, I make sure that inputs are prepared exactly as in training, because that&rsquo;s what usually breaks.&rdquo;
          </p>
        </Callout>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Which of these takes the least time and finds the most mistakes?</>,
            options: ["A larger network", "One batch by heart", "Tuning the step size over a night"],
            answer: 1,
            explain: <>Ten seconds, and it tests the model, the loss, the slopes, the order of the loop and the optimiser all at once. If you take only one thing from this track, take this.</>,
          }]}
        />

        <Backlinks items={[{ label: "A training recipe for pictures", href: "/learn/convolutional-networks/recipe" }, { label: "Which optimiser, when?", href: "/learn/optimisation/which-one-when" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/outside-python", label: "Outside Python" }} next={{ href: "/learn/large-language-models", label: "Large language models", lead: "Next track:" }} />
    </article>
  );
}
