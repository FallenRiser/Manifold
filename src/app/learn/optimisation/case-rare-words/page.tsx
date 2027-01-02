import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Case 1: words that hardly ever appear — Manifold",
  description:
    "The first optimiser of our own. We know how often each word has come up, so its step shrinks with exactly that number. Tested against tuned rivals: better than AdaGrad and Adam, with a reason that you can name.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.rare as unknown as Record<string, [number, number, number]>;
const codeRare = `# 3,000 short texts from 400 words. Word number k is in about one of k texts.
rng = np.random.default_rng(0)
how_common = 1 / np.arange(2, 402)
texts = (rng.random((4000, 400)) < how_common).astype(float)
truth = rng.normal(0, 1.5, 400)
score = texts @ truth
chance = 1 / (1 + np.exp(-(score - np.median(score))))
labels = (rng.random(4000) < chance).astype(float)
train, test = slice(0, 3000), slice(3000, 4000)

def run(rule, step_size):
    w, bias = np.zeros(400), 0.0
    seen = np.zeros(400)                 # how often has each word come up so far?
    squares = np.zeros(400)
    for start in range(0, 3000, 20):
        X, y = texts[start:start + 20], labels[start:start + 20]
        error = 1 / (1 + np.exp(-(X @ w + bias))) - y
        slope = X.T @ error / 20
        bias = bias - 0.1 * error.mean()

        if rule == "plain":
            w = w - step_size * slope
        if rule == "AdaGrad":
            squares = squares + slope ** 2
            w = w - step_size * slope / (np.sqrt(squares) + 1e-8)
        if rule == "our own":
            seen = seen + X.sum(axis=0)
            w = w - step_size * slope / np.sqrt(1 + seen)

    p = 1 / (1 + np.exp(-(texts[test] @ w + bias)))
    return -np.mean(np.log(np.where(labels[test] == 1, p, 1 - p)))

# Every rule gets the same care: its own list of step sizes, by factors of about 3.
for rule, sizes in [("plain", [0.3, 1, 3, 10]), ("AdaGrad", [0.1, 0.3, 1, 3]),
                    ("our own", [3, 10, 30, 100])]:
    losses = [run(rule, size) for size in sizes]
    best = int(np.argmin(losses))
    print(f"{rule:8} best step {sizes[best]:4}   loss on new texts {losses[best]:.4f}")`;
const outRare = `plain    best step    3   loss on new texts 0.4401
AdaGrad  best step    1   loss on new texts 0.4161
our own  best step   30   loss on new texts 0.4023`;

export default function RareCasePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Case study"]}
        title={<>Case 1: words that hardly ever appear</>}
        intro={<>Two thousand words, and most of them turn up once in a thousand texts. AdaGrad guesses from the slopes how rare a word is. We don&rsquo;t have to guess. We can count.</>}
      />

      <div className="lesson">
        <h2>1. The fault, in one sentence</h2>
        <p>
          <em>With plain descent, the weight of a rare word gets a step just as small as that of a common one, only a thousand times less often, so it never gets anywhere.</em>
        </p>

        <h2>2. Measured</h2>
        <p>
          In our made-up texts, word number k is in about one of k texts. After 6,000 texts, the most common words have come up 3,000 times and the rarest three times. With plain descent, a rare weight has moved by three small steps. That&rsquo;s the fault in one number: 3 against 3,000.
        </p>

        <h2>3. The part</h2>
        <p>It&rsquo;s the <strong>scale</strong>. Rare weights need larger steps. The slope is fine, a memory isn&rsquo;t needed, and the pace isn&rsquo;t the problem.</p>

        <h2>4. The change</h2>
        <p>
          <Link href={`${R}/adagrad`} style={link}>AdaGrad</Link> divides by the root of the sum of squared slopes. For a word, that&rsquo;s roughly the root of how often it came up. But only roughly. The slopes also depend on how <em>wrong</em> the model was each time. A rare word that happened to come up in a few hard texts gets a large sum and is slowed down, although we know
          hardly anything about it.
        </p>
        <p>We know the number itself. Let <M>n</M> be how often the word has come up so far. Then:</p>
        <MathBlock>{r`w \leftarrow w - \frac{\eta}{\sqrt{1 + n}}\;g`}</MathBlock>
        <p>
          Why the root? Think of the weight as an estimate from <M>n</M> observations. The error of such an estimate falls like <M>{r`1/\sqrt n`}</M>. So the step has about the size of what we still don&rsquo;t know.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Our rule against AdaGrad and Adam, all tuned with care, on new texts. What do you expect?</>}
          options={["Ours is worse, the others are tried and tested", "About level", "Ours is a little better"]}
          nudge="Locked in. This is step 5."
        />

        <h2>5. A fair test</h2>
        <Facts
          head={["Rule", "Best step size", "Loss on new texts", "Sorted correctly"]} nums={[1, 2, 3]} on={4}
          rows={[["sgd", "plain descent"], ["momentum", "momentum"], ["adam", "Adam"], ["adagrad", "AdaGrad"], ["counting", "our own"]].map(([k, n]) => [n, F[k][0], F[k][1].toFixed(4), share(F[k][2], 1)])}
        />
        <p>
          (6,000 training texts, one walk through them, 3,000 new texts, mean of five made-up worlds. Five or six step sizes for each.) Our rule has the lowest loss. Be honest about the last column, though: in the share sorted correctly, ours, AdaGrad and Adam are level. It gives better <em>probabilities</em>, not more right answers.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeRare} />
        <CodeOutput>{outRare}</CodeOutput>
        <p>
          A smaller version of the same test, so that it runs in a second. The rule itself is two lines. Look at its best step size, 30! It isn&rsquo;t comparable with the others, because it&rsquo;s divided by something else. If you had tried only the usual values around 0.1, you&rsquo;d have thrown the idea away.
        </p>

        <h2>What it costs, and when it fails</h2>
        <ul>
          <li>It needs <strong>one number</strong> for each word, like AdaGrad. If words are counted anyway, it needs nothing extra.</li>
          <li>It works because a slope here is about the same size each time. In a deep network that isn&rsquo;t so, and there the squares know more than the count.</li>
          <li>Like AdaGrad, it never forgets. If the meaning of a word changes over the years, the weight is too tired to follow.</li>
        </ul>

        <Callout color={AMBER} title="Why it won">
          <p style={{ marginBottom: 0 }}>
            Not because the formula is clever. AdaGrad <em>estimates</em> how much is known about a weight, and we <em>know</em> it. Whenever a general method estimates something that you could simply count or look up, there&rsquo;s a chance for you.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/four-parts", label: "Four parts you can swap" }} next={{ href: "/learn/optimisation/case-wrong-labels", label: "Case 2: labels that are wildly wrong" }} />
    </article>
  );
}
