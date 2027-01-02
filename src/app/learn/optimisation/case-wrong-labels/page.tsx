import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WrongLabelsLab } from "@/components/labs/WrongLabelsLab";

export const metadata = {
  title: "Case 2: labels that are wildly wrong — Manifold",
  description:
    "Five per cent of the answers are off by a mile, and Adam learns from them. We cut the slope of every single example before taking the mean, and end up about seventeen times closer to the truth. Why the order of two operations decides everything.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.wrong as unknown as Record<string, Record<string, [number, number, number]>>;
const NAMES: [string, string][] = [["sgd", "plain descent"], ["adam", "Adam"], ["sign", "sign descent"], ["clip the batch", "clip the mean of the batch"], ["clip each example", "clip each example, then take the mean"]];
const codeWrong = `rng = np.random.default_rng(1)
truth = np.array([2.0, 1.0, -1.0, 0.5])

def batch(size=16):
    """Good measurements, but 5% of the answers are off by a mile."""
    X = rng.normal(size=(size, 4))
    y = X @ truth + rng.normal(0, 0.5, size)
    wild = rng.random(size) < 0.05
    y[wild] = y[wild] + rng.normal(0, 50, wild.sum())
    return X, y

def slopes_of_each(w, X, y):
    """One row for each example: the slope that this example alone would give."""
    error = X @ w - y
    return error[:, None] * X

def clip_rows(G, limit):
    """Shorten every row that's longer than the limit."""
    lengths = np.linalg.norm(G, axis=1, keepdims=True)
    return G * np.minimum(1, limit / lengths)

def train(clip_each, step_size=0.03, steps=1500):
    w = np.zeros(4)
    for step in range(steps):
        X, y = batch()
        G = slopes_of_each(w, X, y)
        if clip_each:
            G = clip_rows(G, limit=3.0)      # first cut, THEN take the mean
        w = w - step_size * (1 - step / steps) * G.mean(axis=0)
    return w

print("truth:          ", truth)
print("plain descent:  ", train(False).round(2))
print("cut each example:", train(True).round(2))`;
const outWrong = `truth:           [ 2.   1.  -1.   0.5]
plain descent:   [ 2.12  1.06 -0.9   0.5 ]
cut each example: [ 2.    1.   -0.99  0.48]`;

export default function WrongCasePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Case study"]}
        title={<>Case 2: labels that are wildly wrong</>}
        intro={<>One sensor reading in twenty is nonsense: 5,000 degrees in a kitchen. You can&rsquo;t find them all. But each of them shouts louder than all the honest ones together.</>}
      />

      <div className="lesson">
        <h2>1. The fault, in one sentence</h2>
        <p><em>A slope is a mean over the batch, and a mean lets a single wild example decide everything.</em></p>

        <h2>2. Measured</h2>
        <p>
          With the squared error, the slope of an example is its error times its features. An honest example has an error of about 0.5. A wild one has an error of about 50. So its slope is a hundred times as long. In a batch of 16, one wild example outweighs the fifteen good ones by far. And with 5% wild ones, more than half of all batches contain one.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Will Adam cope with it? It divides large slopes by their size, after all.</>}
          options={["Yes, much better than plain descent", "Hardly better", "It gets worse the longer you train"]}
          nudge="Locked in. The lab compares both with our own rule."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Set the wild answers to 0% first. Are all three equally good? Then go to 2%, 5% and 20%. Follow the three paths, and compare how the three distances grow.</>}
          insight={<>Without wild answers, all three end about 0.02 from the truth. With 5%, plain descent is 0.265 away, Adam 0.230, and our own rule 0.023, ten times closer. Even with one answer in five wrong, ours is only 0.033 away, and the others are more than 0.5. Adam does scale the crazy batch down, but it still walks in its direction, and it remembers it for ten steps.</>}
        >
          <WrongLabelsLab />
        </LabFrame>

        <h2>3. The part</h2>
        <p>
          <strong>Which slope.</strong> The wild ones have to be stopped <em>before</em> they get into the mean. After that, no optimiser in the world can separate them again. Adam, clipping the batch, a smaller step size: they all come too late.
        </p>

        <h2>4. The change</h2>
        <p>Work out the slope of every example on its own. Cut each to a length of at most <M>c</M>. Only then take the mean:</p>
        <MathBlock>{r`g = \frac{1}{B}\sum_{i=1}^{B} g_i \cdot \min\!\left(1,\ \frac{c}{|g_i|}\right)`}</MathBlock>
        <p>
          Now every example has at most one vote of strength <M>c</M>. A wild one still votes in the wrong direction, but it can&rsquo;t shout any more. And since the wild ones point in random directions, their votes largely cancel.
        </p>
        <p>
          Compare with ordinary <Link href={`${R}/clipping`} style={link}>clipping</Link>: the same two operations, cutting and averaging, in the other order. That&rsquo;s the whole difference.
        </p>

        <h2>5. A fair test</h2>
        <p>20 weights, 2,000 steps with batches of 16, eight runs, a list of step sizes for each, and cooling for all:</p>
        <Facts
          head={["Distance from the truth", "Clean labels", "5% wild"]} nums={[1, 2]} on={4}
          rows={NAMES.map(([k, n]) => [n, F.clean[k][1].toFixed(3), F["5% wrong"][k][1].toFixed(3)])}
        />
        <p>
          Ours comes out {(F["5% wrong"].adam[1] / F["5% wrong"]["clip each example"][1]).toFixed(1)} times closer than Adam. And the first column matters just as much: with clean labels, it costs nothing. You can leave it switched on. Notice sign descent too, which does quite well, because a sign can&rsquo;t shout either.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeWrong} />
        <CodeOutput>{outWrong}</CodeOutput>
        <p>Change <code>limit=3.0</code> to 0.3 and to 100 and run it again. Too large, and the wild ones get through. Much too small, and it still works, but every honest example is cut as well, and the training gets slower.</p>

        <h2>What it costs</h2>
        <ul>
          <li>You need the slope of <strong>each example</strong>, not only the sum. For a linear model that&rsquo;s free. In a large network it costs memory. PyTorch can do it with <code>torch.func</code>.</li>
          <li>If the <em>honest</em> large errors are important, for instance rare but real accidents, this rule silences them too. It can&rsquo;t tell an accident from nonsense. You have to.</li>
        </ul>

        <Callout color={AMBER} title="The same thing from the other side">
          <p style={{ marginBottom: 0 }}>
            You could also change the <em>loss</em>. The Huber loss is a parabola near 0 and a straight line further out, so its slope can&rsquo;t grow beyond a limit. For a linear model that&rsquo;s nearly the same as our rule. Often a fault can be repaired in the data, in the loss or in the optimiser. Choose the earliest place you can reach. And this trick has a second use: with noise added,
            clipping each example is the basis for training with <em>private</em> data, because nobody&rsquo;s record can leave a large trace.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Outliers and leverage", href: "/learn/linear-regression/outliers-leverage-influence" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/case-rare-words", label: "Case 1: words that hardly ever appear" }} next={{ href: "/learn/optimisation/case-shares", label: "Case 3: weights that are shares" }} />
    </article>
  );
}
