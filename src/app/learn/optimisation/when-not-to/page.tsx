import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "When not to — Manifold",
  description:
    "Most problems don't need a new optimiser. What to try first, in order of cost, the price of running your own, two cases to decide, and a check of the whole track.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function WhenNotPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>When not to</>}
        intro={<>You can build an optimiser now. That&rsquo;s a good reason to think twice about whether you should.</>}
      />

      <div className="lesson">
        <h2>Cheaper repairs first</h2>
        <p>A fault can usually be repaired in several places. The earlier in the chain, the better, because an early repair helps everything that comes after it:</p>
        <Facts
          head={["Try this", "For example", "It takes"]}
          rows={[
            ["1. The data", "remove readings that can't be real, scale the features", "an hour"],
            ["2. The loss", "the absolute error or the Huber loss with wild labels", "one line"],
            ["3. The model", "ReLU for a gradient that fades, softmax for shares", "one line"],
            ["4. A setting", "step size, clipping, warm-up, the fading of the squares", "a few trainings"],
            ["5. Another ready-made optimiser", "AdaGrad for rare features", "one line and new tuning"],
            ["6. Your own", "what the last pages were about", "days, and care for years"],
          ]}
        />
        <p>
          Go back to our three cases with this list. The wild labels could have been handled by a Huber loss (2). The shares by a softmax (3), which did just as well. Only the rare words really gained something that nothing in the shop could offer, and even there AdaGrad (5) came close.
        </p>

        <h2>What your own one costs</h2>
        <ul>
          <li><strong>Nobody else knows its bugs.</strong> Adam has been run billions of times. If it does something strange, you find an explanation on the internet. With yours, you&rsquo;re the only expert.</li>
          <li><strong>The next person has to understand it.</strong> In two years, somebody will ask why this isn&rsquo;t simply AdamW. Write the answer next to the code: the fault, the measurement, the test.</li>
          <li><strong>The library&rsquo;s version is fast.</strong> A loop over weights in Python can be ten times slower.</li>
        </ul>

        <h2>When it&rsquo;s right</h2>
        <p>
          When three things come together: you can <strong>name the fault</strong> in a sentence, you <strong>know something</strong> that a general optimiser can&rsquo;t know, and the gain is <strong>worth years of care</strong>. That happens in search engines, in recommendations, in training models that cost millions. It also happens in small problems with odd rules. And it&rsquo;s always right if you want to
          <em> learn</em> how optimisers work.
        </p>

        <DecisionPoint
          accent={AMBER}
          question={<>A colleague shows you a formula that joins Adam with a term from physics. On their problem it beats Adam by 0.4 points, in one run.</>}
          options={[
            { label: "Use it, better is better", verdict: "miss", response: <>One run, and 0.4 points. In our own race, two starts of the <em>same</em> optimiser differed by up to 2.6 points.</> },
            { label: "Ask which fault it repairs, and for the five tests", verdict: "best", response: <>A formula without a fault is a solution looking for a problem. If there&rsquo;s a good answer, the tests will show it, and then it&rsquo;s exciting.</> },
            { label: "Ignore it", verdict: "close", response: <>You&rsquo;ll be right most of the time. But RMSProp began on a slide in a lecture. Ask first.</> },
          ]}
        />
        <DecisionPoint
          accent={AMBER}
          question={<>Your model for power stations must never let one of its weights jump by more than 0.01 in a day, by order of the safety office. AdamW is used now, with a small step size.</>}
          options={[
            { label: "Keep AdamW, the step size is small enough", verdict: "miss", response: <>&ldquo;Usually small enough&rdquo; isn&rsquo;t &ldquo;never&rdquo;. After a quiet stretch, a step of Adam can be more than three times the step size.</> },
            { label: "AdamW, and cut each weight's change to 0.01 a day afterwards", verdict: "best", response: <>Two lines after the step, easy to read, easy to test, and it holds with certainty. Most &ldquo;own optimisers&rdquo; in real life look like this: a known one with one extra rule.</> },
            { label: "A new optimiser with a built-in limit", verdict: "close", response: <>It would work, but you&rsquo;d have to test everything anew. If a rule can be put <em>around</em> a known optimiser, that&rsquo;s nearly always better.</> },
          ]}
        />

        <Quiz
          accent={AMBER}
          title="The whole track in five questions"
          questions={[
            { q: <>A ten-layer network with sigmoids doesn&rsquo;t learn. What first?</>, options: ["Adam", "A larger step size", "Another activation function and start"], answer: 2, explain: <>The gradient doesn&rsquo;t arrive. In our measurement, Adam took it from 10% to 20%, and ReLU with plain descent to 94%.</> },
            { q: <>In a bowl with curvature 4, at which step size does plain descent start to fly off?</>, options: ["1/4", "1/2", "4"], answer: 1, explain: <>Two divided by the curvature. At 1/4 it would arrive in a single step.</> },
            { q: <>What does Adam add to RMSProp?</>, options: ["A memory for the direction, and the correction of the start", "A schedule", "Weight decay"], answer: 0, explain: <>A fading mean of the slopes on top, and both means corrected because they start at 0. Decay outside the fraction is what the W in AdamW adds.</> },
            { q: <>Your loss jitters at the end and doesn&rsquo;t get lower. Which part do you change?</>, options: ["Which slope", "The scale", "The pace"], answer: 2, explain: <>Noise and a constant step size keep the ball wandering. Cool down, or average the weights.</> },
            { q: <>When does an optimiser of your own have a real chance against Adam?</>, options: ["When its formula is more complicated", "When you know something about the problem that Adam can’t know", "Never"], answer: 1, explain: <>How often a word came up, that some labels are nonsense, that weights are shares. Knowledge beats a general method, a prettier formula doesn&rsquo;t.</> },
          ]}
        />

        <Callout color={AMBER} title="What you've got now">
          <p style={{ marginBottom: 0 }}>
            You can look at any optimiser, take it apart into its <Link href={`${R}/four-parts`} style={link}>four parts</Link>, and say which fault each part repairs. That&rsquo;s worth more than knowing the formulas by heart. There will be new names every year. The faults stay the same.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/proving-it", label: "Proving that it works" }} next={{ href: "/learn/optimisation/mixed-set", label: "Mixed set: optimisers" }} />
    </article>
  );
}
