import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FoolLab } from "@/components/labs/FoolLab";

export const metadata = {
  title: "Tiny changes, wrong answers — Manifold",
  description:
    "Adversarial examples: change every pixel a little in the direction that hurts the network most. How it's done with one gradient, how much chance alone does with the same strength, what training on such pictures brings, and where it matters outside the laboratory.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.fool as unknown as { eps: number[] } & Record<string, number[]>;
const codeFool = `rng = np.random.default_rng(0)
A, a = Tensor(rng.normal(size=(64, 32)) * 0.15), Tensor(np.zeros(32))
B, b = Tensor(rng.normal(size=(32, 10)) * 0.2), Tensor(np.zeros(10))
network = lambda x: tanh(x @ A + a) @ B + b

optimiser = Adam([A, a, B, b], step_size=0.01)
for step in range(400):
    some = rng.integers(0, 1200, size=32)
    loss(network(Tensor(train_x[some].reshape(32, 64))), train_y[some]).backward()
    optimiser.step()

x = Tensor(test_x.reshape(-1, 64))
loss(network(x), test_y).backward()                  # the slope for the PIXELS, not for the weights
direction = np.sign(x.grad)

def right(pictures):
    return (network(Tensor(np.clip(pictures, 0, 1))).value.argmax(axis=1) == test_y).mean()

for strength in [0, 0.05, 0.1, 0.2]:
    on_purpose = right(x.value + strength * direction)
    by_chance = right(x.value + strength * np.sign(rng.normal(size=x.value.shape)))
    print(f"every pixel by {strength:4}: on purpose {on_purpose:.0%} right, by chance {by_chance:.0%} right")`;
const outFool = `every pixel by    0: on purpose 97% right, by chance 97% right
every pixel by 0.05: on purpose 81% right, by chance 97% right
every pixel by  0.1: on purpose 44% right, by chance 95% right
every pixel by  0.2: on purpose 3% right, by chance 92% right`;

export default function TinyChangesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Tiny changes, wrong answers</>}
        intro={<>You can&rsquo;t see any difference between the two pictures. The network says &ldquo;4&rdquo; to the first and &ldquo;9&rdquo; to the second, and it&rsquo;s sure both times.</>}
      />

      <div className="lesson">
        <h2>The slope, turned round</h2>
        <p>
          In training, you ask: how must the <em>weights</em> change so that the loss gets smaller? You can ask the same machine another question: how must the <strong>pixels</strong> change so that the loss gets <strong>larger</strong>? The backward pass gives you a slope for every pixel. Then change each pixel by the same small amount, up or down, whichever hurts:
        </p>
        <MathBlock>{String.raw`x_{\text{bad}} = x + \varepsilon\cdot\operatorname{sign}\!\left(\frac{\partial L}{\partial x}\right)`}</MathBlock>
        <p>
          Every pixel moves by only <M>{String.raw`\varepsilon`}</M>. But they all pull in the same direction, and there are many of them. The network adds up hundreds of small nudges, and the sum is large. Such a picture is called an <strong>adversarial example</strong>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Each pixel may change by 10% of the full brightness. By chance, that hardly bothers the network. And on purpose, with several such steps?</>}
          options={["It’s about the same, 10% is little", "About three quarters are still right", "Only a bit more than half are still right"]}
          nudge="Locked in. Compare the two pictures on the right in the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Raise the strength step by step. When does the network fall for the changed 4? Look at the change by chance next to it, which is just as large. Then switch to the network that was trained on such pictures.</>}
          insight={<>The 4 tips over at a change of only 5% per pixel, and becomes a 9 with 90% certainty. The same amount by chance does nothing, and even three times as much doesn&rsquo;t. It isn&rsquo;t about how much you change, but about the direction. The network that was trained on such pictures holds longer, and it&rsquo;s much less sure of itself from the start.</>}
        >
          <FoolLab />
        </LabFrame>

        <h2>Measured</h2>
        <Facts
          head={["Each pixel may change by", ...F.eps.map((e) => share(e))]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["ordinary network, by chance", "ordinary, by chance"], ["ordinary network, on purpose", "ordinary"], ["trained on such pictures, by chance", "trained on them, by chance"], ["trained on such pictures, on purpose", "trained on them"]].map(([n, k]) => [n, ...F[k].map((v) => share(v))])}
        />
        <p>At 10% per pixel, chance costs one point and intention costs 41. At 20%, only 4 of 100 are left, on pictures that you&rsquo;d read without any trouble.</p>
        <p>If you train on such pictures, it gets better: 87% instead of 57% at 10%, and 54% instead of 4% at 20%. The price on ordinary pictures is small here, 98.2 instead of 98.9%. On photos, it&rsquo;s much higher. And look at the last column: at 30%, the trained network falls as well. It has learned to withstand a certain amount, not everything.</p>

        <CodeBlock setup={ENGINE_PIXEL_SETUP} fromScratch={codeFool} />
        <CodeOutput>{outFool}</CodeOutput>

        <h2>Why are networks so easy to fool?</h2>
        <p>
          Mostly because of simple arithmetic. Think of a unit that adds up 10,000 pixels with weights of about the same size. Change each pixel by a hundredth in the right direction, and the sum moves by a hundred. In many dimensions, many tiny things make a big one. People don&rsquo;t add up pixels. We see shapes. A network uses <em>every</em> pattern that helps, also faint ones that we don&rsquo;t notice.
        </p>

        <h2>Does it matter?</h2>
        <Facts
          head={["Situation", "Worry?"]}
          rows={[["Sorting holiday photos", "no, nobody gains anything"], ["A filter against forbidden pictures", "yes, people will try to get past it"], ["Stickers on traffic signs", "yes. It has been shown that a few of them can mislead a network"], ["Medical pictures", "less because of attacks than because of the message: such a network leans on things that no doctor sees"]]}
        />
        <p>
          The best-known defence is on the table above: train on pictures that were changed on purpose. It helps, it makes training several times slower, and it often costs a bit of accuracy on ordinary pictures. A complete protection isn&rsquo;t known.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>An attacker doesn&rsquo;t know your network and has no slopes from it. Are you safe?</>,
            options: ["Yes", "No, pictures made against a similar network often work as well", "Yes, if the network is large"],
            answer: 1,
            explain: <>Networks trained on similar data make similar mistakes. A picture that fools one often fools another. Keeping your network secret makes it harder, but it isn&rsquo;t a wall.</>,
          }]}
        />

        <Backlinks items={[{ label: "The gradient points uphill", href: "/learn/math-foundations/gradients" }, { label: "Where is it looking?", href: `${R}/where-it-looks` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/moving-pictures", label: "Moving pictures" }} next={{ href: "/learn/convolutional-networks/playbook", label: "The playbook" }} />
    </article>
  );
}
