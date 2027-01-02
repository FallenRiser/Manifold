import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "The network on the desk — Manifold",
  description:
    "A 64-64-10 network in 25 lines of NumPy, trained on 1,198 digits and tested on whole writers, against a straight classifier and three nearest neighbours. An honest comparison in which the simplest method wins, and why we keep the network anyway.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type M_ = { mean: number; starts: number[] };
const S = facts.split as unknown as Record<"whole writers", Record<string, M_>> & { "nearest mean digit": number; "most frequent digit": number };
const codeNet = `from sklearn.datasets import load_digits
import numpy as np

X, y = load_digits(return_X_y=True); X = X / 16
A, a, B, b = X[:1198], y[:1198], X[1198:], y[1198:]                 # the last 599: whole writers it never sees
rng = np.random.default_rng(0)
W1, c1 = rng.normal(size=(64, 64)) * np.sqrt(2 / 64), np.zeros(64)
W2, c2 = rng.normal(size=(64, 10)) * np.sqrt(1 / 64), np.zeros(10)

def forward(X):
    h = np.maximum(0, X @ W1 + c1)                                  # the 64 units
    z = h @ W2 + c2
    p = np.exp(z - z.max(axis=1, keepdims=True))
    return h, p / p.sum(axis=1, keepdims=True)                      # ten chances

P = [W1, c1, W2, c2]; m = [np.zeros_like(w) for w in P]; v = [np.zeros_like(w) for w in P]
for step in range(1, 1501):
    i = rng.integers(0, len(A), 64)
    h, p = forward(A[i])
    d2 = p.copy(); d2[np.arange(64), a[i]] -= 1; d2 /= 64            # softmax and cross-entropy: chance minus truth
    d1 = (d2 @ W2.T) * (h > 0)
    G = [A[i].T @ d1 + 1e-4 * W1, d1.sum(0), h.T @ d2 + 1e-4 * W2, d2.sum(0)]
    for w, g, mm, vv in zip(P, G, m, v):                            # Adam
        mm += 0.1 * (g - mm); vv += 0.001 * (g * g - vv)
        w -= 0.002 * (mm / (1 - 0.9 ** step)) / (np.sqrt(vv / (1 - 0.999 ** step)) + 1e-8)
    if step in (100, 500, 1500):
        print(f"step {step:4}: training {(forward(A)[1].argmax(1) == a).mean():.1%}, writers it never saw {(forward(B)[1].argmax(1) == b).mean():.1%}")
print("weights:", sum(w.size for w in P))`;
const outNet = `step  100: training 93.6%, writers it never saw 88.5%
step  500: training 98.9%, writers it never saw 91.7%
step 1500: training 100.0%, writers it never saw 92.8%
weights: 4810`;

export default function TheNetworkPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The job"]}
        title={<>The network on the desk</>}
        intro={<>64 numbers in, 64 units in the middle, 10 chances out. Built once by hand, so that later, nobody can say it was the network&rsquo;s fault without knowing what&rsquo;s inside.</>}
      />

      <div className="lesson">
        <Letter act={1} page={5}>Is a network even the right tool for 64 pixels?</Letter>
        <h2>First, the simple ones</h2>
        <p>
          Before anything is trained, some things that cost nothing. Always answer with the most frequent digit: {share(S["most frequent digit"])}. Work out the <em>mean picture</em> of each digit and choose the most similar one: {share(S["nearest mean digit"])}. That&rsquo;s already remarkably good, with no training at all. Whoever builds a network has to beat that.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Three contestants: a straight classifier, a network with 64 units, and &ldquo;take the three most similar digits and let them vote&rdquo;. Who&rsquo;s best on new writers?</>}
          options={["The network", "The straight classifier", "The three most similar digits"]}
          nudge="Locked in. The table shows the mean of five splits, with whole writers."
        />

        <Facts
          head={["", "Right on new writers", "Lowest and highest of five splits"]}
          nums={[1, 2]}
          rows={([["three nearest", "three nearest digits"], ["network", "network, 64 units"], ["straight", "straight classifier"]] as const).map(([k, n]) => [n, share(S["whole writers"][k].mean, 1), `${share(Math.min(...S["whole writers"][k].starts), 1)} to ${share(Math.max(...S["whole writers"][k].starts), 1)}`])}
        />
        <p>
          The simplest one wins, in all five splits. That&rsquo;s an honest result, and it happens often with small, clean data. We still go on with the network, for three reasons, and you should be able to name yours as well:
        </p>
        <ul>
          <li>It gives a <strong>chance</strong> for each digit. We&rsquo;ll need that in act 4 to know when to ask a person.</li>
          <li>It needs 4,810 numbers, however much it has learned from. The nearest-digit method has to carry all of its examples with it.</li>
          <li>And it&rsquo;s what you&rsquo;ll meet out there. The faults of this capstone hit <em>every</em> method, by the way. On the first day, the three nearest digits fail just as miserably.</li>
        </ul>

        <h2>The whole network</h2>
        <CodeBlock setup={""} fromScratch={codeNet} />
        <CodeOutput>{outNet}</CodeOutput>
        <p>
          Everything in it you know from the <Link href="/learn/perceptron-to-mlp" style={link}>neural network tracks</Link>: the <Link href="/learn/initialisation-and-normalisation" style={link}>starting values</Link>, the <Link href="/learn/backpropagation" style={link}>backward pass</Link>, <Link href="/learn/optimisation/adam" style={link}>Adam</Link>. On the training digits, it&rsquo;s perfect. On new writers, there&rsquo;s a gap of several points, and that&rsquo;s normal.
        </p>

        <h2>Freeze it</h2>
        <p>
          This network, five starts of it, is now <strong>frozen</strong>. In the whole of act 2, not a single weight will change. If the score rises anyway, then it can&rsquo;t have been the network.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your network loses to three nearest neighbours on the test. Which reason for taking the network anyway is a <em>bad</em> one?</>,
            options: ["It answers in a microsecond, and memory is scarce", "It’s more modern, and we’ve already put three weeks into it", "We need chances that we can set a threshold on"],
            answer: 1,
            explain: <>What you&rsquo;ve already spent is gone, whichever you take. If no reason is left except pride, take the simple one.</>,
          }]}
        />

        <Redirect>What&rsquo;s the &ldquo;three nearest digits&rdquo; of your project, the method that takes ten minutes to build? Do you know its score? If not, build it before you go on.</Redirect>
        <RuleStamp page="the-network" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/whole-writers", label: "Keep each writer together" }} next={{ href: "/learn/worked-on-my-desk-capstone/three-hundred-drawings", label: "Three hundred drawings" }} />
    </article>
  );
}
