import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Which one, when — Manifold",
  description:
    "AdamW for transformers and most deep networks, SGD with momentum for image networks if you can tune, AdaGrad for rare features, L-BFGS for small smooth problems. A table with reasons, warning signs and four cases to decide.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function WhichPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Which one, when</>}
        intro={<>You&rsquo;ve met fifteen optimisers. Tomorrow you need one. Here&rsquo;s the short answer, the longer one, and the cases in which both are wrong.</>}
      />

      <div className="lesson">
        <h2>The short answer</h2>
        <p><strong>AdamW</strong> with a step size around 0.001 (0.0003 for transformers), a short warm-up, and cooling along a cosine. It&rsquo;s rarely the best there is and hardly ever bad. Start there, and change it only for a reason.</p>

        <h2>The longer answer</h2>
        <Facts
          head={["You have", "Take", "Because"]}
          rows={[
            ["a transformer, or a deep network you know little about", <strong key="1">AdamW, warm-up, cooling</strong>, "it forgives a wrong step size, and layers of different steepness"],
            ["an image network and time to tune", <strong key="2">SGD with momentum, cooling</strong>, "often as good or better on new data, and half the memory"],
            ["a recurrent network", <strong key="3">Adam or RMSProp, with clipping</strong>, "gradients can blow up from one step to the next"],
            ["counted words, clicks, rare features", <strong key="4">AdaGrad</strong>, "a rare weight gets large steps when its turn comes"],
            ["reinforcement learning", <strong key="5">Adam or RMSProp</strong>, "the data changes while you learn, so old slopes must be forgotten"],
            ["a few thousand weights, all data in memory, a smooth loss", <strong key="6">L-BFGS</strong>, "it learns the curvature and needs very few steps"],
            ["a penalty with a kink, such as the lasso", <strong key="7">coordinate descent</strong>, "it finds exact zeros"],
            ["batches of tens of thousands", <strong key="8">LAMB or LARS</strong>, "every layer moves by the same percentage"],
            ["a very large model and little memory", <strong key="9">Lion</strong>, "one extra number for each weight, not two"],
          ]}
        />
        <p>
          The reasons matter more than the names. Each row names a <em>fault</em> of plain descent and the optimiser that repairs it. If your problem has another fault, the row doesn&rsquo;t apply, however well the first column fits.
        </p>

        <h2>Signs that you should change something</h2>
        <ul>
          <li><strong>The loss is <code>nan</code>.</strong> Step size ten times smaller. Then clipping. Only then another optimiser.</li>
          <li><strong>The loss falls, but endlessly slowly.</strong> Raise the step size by 3, twice. If it breaks before it helps, you&rsquo;re in a <Link href={`${R}/narrow-valleys`} style={link}>narrow valley</Link>: go from SGD to AdamW.</li>
          <li><strong>The loss jitters and doesn&rsquo;t settle.</strong> Cool down, or average the weights.</li>
          <li><strong>One run in five dies.</strong> Warm-up.</li>
          <li><strong>The training loss is fine, but new data is bad.</strong> That isn&rsquo;t the optimiser&rsquo;s fault. Look at <Link href="/learn/nn-regularisation" style={link}>regularisation</Link> and at your data.</li>
        </ul>

        <h2>Four cases</h2>
        <DecisionPoint
          accent={AMBER}
          question={<>Logistic regression with 40 features and 20,000 rows, all scaled.</>}
          options={[
            { label: "AdamW with batches of 32", verdict: "close", response: <>It works, but now you have to choose a step size, a batch and a schedule for a problem that doesn&rsquo;t need any of them.</> },
            { label: "L-BFGS", verdict: "best", response: <>A smooth loss with a single lowest point, few weights, and everything fits into memory. A dozen steps, nothing to tune. It&rsquo;s what scikit-learn does anyway.</> },
            { label: "Coordinate descent", verdict: "close", response: <>Fine as well, and the best choice if you add a lasso penalty and want exact zeros. Without it, L-BFGS is simpler.</> },
          ]}
        />
        <DecisionPoint
          accent={AMBER}
          question={<>A recommender has a vector for each of two million products. Most of them come up less than once a day.</>}
          options={[
            { label: "Plain SGD", verdict: "miss", response: <>The popular products would be learned and the rest would stay at their random start. They&rsquo;d get the same small step, only thousands of times less often.</> },
            { label: "AdaGrad", verdict: "best", response: <>That&rsquo;s its home ground. Each product has a step size of its own, and one that hardly ever turns up still takes large steps when it does.</> },
            { label: "Adam", verdict: "close", response: <>It can work, but its means fade even while a product isn&rsquo;t there, and then the next step is up to three times too large. There are versions for sparse data that avoid this.</> },
          ]}
        />
        <DecisionPoint
          accent={AMBER}
          question={<>You repeat a published experiment on images. The paper used SGD with momentum and step size 0.1. You&rsquo;d like to use AdamW, because it&rsquo;s more modern.</>}
          options={[
            { label: "AdamW with step size 0.1", verdict: "miss", response: <>A step size belongs to an optimiser. For AdamW, 0.1 means that every weight moves by up to 0.1 in each step. The network won&rsquo;t survive that.</> },
            { label: "SGD exactly as in the paper, and AdamW afterwards", verdict: "best", response: <>First show that you can reach the published number. Otherwise you&rsquo;ll never know whether a difference comes from the optimiser or from a mistake in your code. Then change <em>one</em> thing.</> },
            { label: "AdamW with 0.001 right away", verdict: "close", response: <>A sensible value, but if the result is worse, you won&rsquo;t know why. You&rsquo;ve changed two things at once: the code and the optimiser.</> },
          ]}
        />
        <DecisionPoint
          accent={AMBER}
          question={<>Your sensor data has a few readings that are wrong by a factor of a hundred, and you can&rsquo;t find them all.</>}
          options={[
            { label: "Adam, it scales large slopes down", verdict: "miss", response: <>It scales them down when they come, but the crazy batch still goes into its memory. We&rsquo;ll measure this in the last chapter. Adam ends up seventeen times further from the truth than the best way.</> },
            { label: "Clip the gradient of the batch", verdict: "close", response: <>Much better than nothing. But within the batch, the one crazy reading has already drowned out the good ones.</> },
            { label: "Another loss, or clip each example", verdict: "best", response: <>The fault lies with single examples, so repair it there. A <em>robust</em> loss such as the absolute error does the same thing from the other side. This is the first job for an optimiser of your own.</> },
          ]}
        />

        <Callout color={AMBER} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Which optimiser would you use?&rdquo; A good answer has three parts: a default, a reason, and a sign that would change your mind. &ldquo;AdamW with warm-up and cosine decay, because it&rsquo;s robust to the learning rate. If it&rsquo;s a vision model and I have the budget, I&rsquo;d compare it with SGD and momentum. If the loss spikes, I&rsquo;d add clipping before I change the optimiser.&rdquo;
          </p>
        </Callout>

        <Backlinks items={[{ label: "The backprop playbook", href: "/learn/backpropagation/the-backprop-playbook" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/a-fair-race", label: "A fair race" }} next={{ href: "/learn/optimisation/tuning", label: "Tuning with ten tries" }} />
    </article>
  );
}
