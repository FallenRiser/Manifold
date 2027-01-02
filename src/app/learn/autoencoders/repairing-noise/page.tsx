import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { RepairLab } from "@/components/labs/RepairLab";

export const metadata = {
  title: "Repairing noise — Manifold",
  description:
    "Denoising autoencoders: dirty picture in, clean picture out. Measured against blurring, PCA and an autoencoder that never saw dirt, at four strengths of noise. Why it helps the codes too, when it invents things, and what it has to do with diffusion models.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const N = facts.noise as unknown as { noise: number[]; kinds: Record<string, number[]> };
const codeDirt = `rng = np.random.default_rng(0)
def layer(a, b):
    return Tensor(rng.normal(size=(a, b)) * np.sqrt(1 / a)), Tensor(np.zeros(b))
(W1, b1), (W2, b2), (W3, b3) = layer(64, 48), layer(48, 48), layer(48, 64)
repair = lambda x: tanh(tanh(x @ W1 + b1) @ W2 + b2) @ W3 + b3

def dirty(x, strength):
    return np.clip(x + strength * rng.normal(size=x.shape), 0, 1)

pixels, new = train_x.reshape(-1, 64), test_x.reshape(-1, 64)
optimiser = Adam([W1, b1, W2, b2, W3, b3], step_size=0.004)
for step in range(1200):
    x = pixels[rng.integers(0, 1200, 64)]
    wrong = repair(Tensor(dirty(x, 0.4))) + (-x)          # dirty in, compared with the CLEAN one
    mistake = (wrong * wrong).sum() * (1 / x.size)
    mistake.backward()
    optimiser.step()

for strength in [0.2, 0.4, 0.6]:
    y = dirty(new, strength)
    print(f"dirt {strength}: mistake before {((y - new) ** 2).mean():.4f}, after {((repair(Tensor(y)).value - new) ** 2).mean():.4f}")`;
const outDirt = `dirt 0.2: mistake before 0.0249, after 0.0175
dirt 0.4: mistake before 0.0842, after 0.0293
dirt 0.6: mistake before 0.1460, after 0.0432`;

export default function RepairingNoisePage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>Repairing noise</>}
        intro={<>Give it dirty digits and demand clean ones back. It learns something odd in the process: not what dirt looks like, but what a digit looks like.</>}
      />

      <div className="lesson">
        <h2>One small change</h2>
        <p>
          Take the autoencoder from the first page. Before a picture goes in, scatter dirt on it, random numbers on each pixel. But compare what comes out with the <strong>clean</strong> picture:
        </p>
        <MathBlock>{String.raw`L = \big\|\,x - \text{decoder}\big(\text{encoder}(x + \text{dirt})\big)\,\big\|^2`}</MathBlock>
        <p>
          Now it can no longer just pass things on. It has to tell what belongs to the digit from what doesn&rsquo;t. And it can do that only if it knows what digits usually look like. That&rsquo;s a <strong>denoising autoencoder</strong>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You compare it with an ordinary autoencoder that never saw dirt in training. Both get dirty digits. How does the ordinary one do?</>}
          options={["Just as well, the narrow middle filters the dirt out", "Better than nothing, but clearly worse", "It makes everything worse"]}
          nudge="Locked in. The table compares five ways."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Start with 0.3 and look at several digits. Then turn the dirt up to 0.9 and press &ldquo;other dirt&rdquo; a few times. When does it begin to draw <em>another</em> digit? And what happens with no dirt at all?</>}
          insight={<>With moderate dirt, the repaired digit is astonishingly clean, far better than after blurring. With a lot of dirt, it still draws something clean, but sometimes the wrong digit, a 9 instead of a 4. It never says that it isn&rsquo;t sure. And without dirt, it makes things slightly worse, because everything has to pass through the narrow middle.</>}
        >
          <RepairLab />
        </LabFrame>

        <Facts
          head={["Mistake with dirt of strength", ...N.noise.map(String)]}
          nums={[1, 2, 3, 4]}
          rows={Object.keys(N.kinds).map((k) => [k, ...N.kinds[k].map((v) => v.toFixed(4))])}
        />
        <p>
          Three things to notice. With very little dirt, it&rsquo;s best to leave the picture alone: going through the narrow middle costs more than the dirt does. From 0.2 on, the network that learned to repair makes between a quarter and half of the mistake that was there. And the same network, trained on clean digits only, is hardly any help: it was never told that dirt is dirt.
        </p>
        <p>
          A rival worth remembering: PCA with 12 numbers takes second place with a single line of code.
        </p>

        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeDirt} />
        <CodeOutput>{outDirt}</CodeOutput>

        <h2>It pulls towards what it knows</h2>
        <p>
          Picture all digits as a thin, winding surface in a space with 64 dimensions. Dirt knocks a picture off this surface, in some random direction. The network learns to pull it back, by the shortest way. So at every place in space, it knows an arrow: <em>that way to the digits</em>.
        </p>
        <p>
          This arrow is worth more than it looks. Apply it again and again, starting from <em>pure</em> noise, and in the end you&rsquo;d arrive at a digit that never existed. Ten years after the first denoising autoencoders, somebody took this idea seriously. That became the <strong>diffusion models</strong> behind most of today&rsquo;s picture generators.
        </p>

        <h2>Where you meet it</h2>
        <Facts
          head={["Use", "Beware"]}
          rows={[
            ["photos taken in the dark", "it invents structures that look right. For a holiday photo, that’s fine"],
            ["X-ray pictures with less radiation", "an invented shadow, or a tumour that was smoothed away, is not"],
            ["old recordings, telephone calls", "it can swallow a consonant and make another word of it"],
            ["as a preparation for another model", <>hide parts and let it fill them in. <Link key="a" href="/learn/large-language-models/fill-or-carry-on" style={link}>BERT</Link> is nothing else</>],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You trained it with random dots as dirt. In use, the pictures have scratches. What will happen?</>,
            options: ["It removes scratches as well, dirt is dirt", "It may keep the scratches, or turn them into strokes, because it never saw any", "It stops with an error"],
            answer: 1,
            explain: <>It learned to undo <em>this</em> kind of dirt. A scratch looks to it like a stroke of a digit. So make your training dirt as similar as possible to what will really come.</>,
          }]}
        />

        <Backlinks items={[{ label: "Fill the gap, or carry on?", href: "/learn/large-language-models/fill-or-carry-on" }, { label: "Bending the training pictures", href: "/learn/convolutional-networks/bending" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/beyond-pca", label: "Beyond PCA, measured" }} next={{ href: "/learn/autoencoders/few-units", label: "Few units at a time" }} />
    </article>
  );
}
