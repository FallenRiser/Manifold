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
  title: "Very large batches — Manifold",
  description:
    "With huge batches you take few steps, so each has to be long, and then some layers explode. LARS and LAMB give every layer a step in proportion to its own weights. Made for batches of tens of thousands, and no help below that, as we measured.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const L = facts.large as unknown as Record<"shallow" | "deep", Record<string, [number, number, number]>>;
const codeTrust = `rng = np.random.default_rng(0)

# Three layers. The size of the weights and the size of the slopes don't fit together.
layers = {
    "first ": (1.0 * rng.normal(size=100), 0.001 * rng.normal(size=100)),
    "middle": (0.1 * rng.normal(size=100), 0.100 * rng.normal(size=100)),
    "last  ": (0.5 * rng.normal(size=100), 2.000 * rng.normal(size=100)),
}

print("layer    plain step moves it by   with a trust ratio")
for name, (weights, slopes) in layers.items():
    size = np.linalg.norm(weights)
    plain = 0.1 * slopes
    trust = size / np.linalg.norm(slopes)
    scaled = 0.01 * trust * slopes
    print(f"{name}   {np.linalg.norm(plain) / size:21.2%}   {np.linalg.norm(scaled) / size:18.2%}")`;
const outTrust = `layer    plain step moves it by   with a trust ratio
first                    0.01%                1.00%
middle                   8.22%                1.00%
last                    33.52%                1.00%`;

export default function LargeBatchPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Very large batches</>}
        intro={<>You rent a thousand graphics cards and want to train in an hour. So each step looks at 32,000 examples and not at 32. Now you have very good slopes and hardly any steps left.</>}
      />

      <div className="lesson">
        <h2>Few steps have to be long steps</h2>
        <p>
          A walk through a million examples with batches of 32 has 31,250 steps. With batches of 32,000 it has 31. If the network is to get equally far, each step must be about a thousand times longer. And as you know, there&rsquo;s an <Link href={`${R}/step-size`} style={link}>edge</Link>.
        </p>
        <p>
          Some layers reach that edge much earlier than others. What counts is how far a step moves a layer <strong>compared with its own weights</strong>. A step of length 1 is nothing for weights of size 1,000 and a catastrophe for weights of size 0.1.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>In our nine-layer network, before training, how much does the ratio &ldquo;size of the weights to size of the slopes&rdquo; differ between the layers?</>}
          options={["It’s the same everywhere", "By a factor of about 3", "By a factor of about 1,000"]}
          nudge="Locked in. It was measured on the digits, and the number comes below the code."
        />

        <h2>The trust ratio</h2>
        <p>
          The idea of <strong>LARS</strong> is to give each layer a step size of its own, so that every layer changes by the same <em>percentage</em>. For each layer, divide the length of its weights by the length of its slopes, and multiply the step by that:
        </p>
        <MathBlock>{r`\text{step of a layer} = \eta\,\frac{|w|}{|g|}\;g`}</MathBlock>
        <p>
          The length of <M>{r`g/|g|`}</M> is 1, so the step is <M>{r`\eta\,|w|`}</M> long. With <M>{r`\eta = 0.01`}</M>, every layer changes by 1% in each step, whatever its slopes look like. The fraction is called the <strong>trust ratio</strong>. <strong>LAMB</strong> does the same with Adam&rsquo;s step in place of the plain slope.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeTrust} />
        <CodeOutput>{outTrust}</CodeOutput>
        <p>
          With one step size for all, the first layer stands still and the last one changes by a third, in the same step. With the trust ratio, all three move by exactly 1%. (In our real nine-layer network the ratio differs by a factor of {(Math.max(...(facts.large.deep.ratio as number[])) / Math.min(...(facts.large.deep.ratio as number[]))).toFixed(0)} from layer to layer, because the start was chosen well.)
        </p>

        <h2>Does it help on a small job?</h2>
        <p>I trained on the digits with <em>all</em> 1,297 training images in a single batch, and gave each optimiser only 30 steps:</p>
        <Facts
          head={["30 steps, everything in one batch", "One hidden layer", "Eight hidden layers"]} nums={[1, 2]} on={1}
          rows={[["momentum", "momentum"], ["adam", "Adam"], ["lars", "LARS"], ["lamb", "LAMB"]].map(([k, n]) => [n, share(L.shallow[k][2], 1), share(L.deep[k][2], 1)])}
        />
        <p>
          (Digits read correctly, mean of five starts, best step size for each.) Adam wins in both columns. LARS and LAMB bring nothing here. That&rsquo;s no contradiction: they were made for ImageNet with batches of 32,000 and for language models trained in an hour, and there they made something possible that didn&rsquo;t work before. Our problem isn&rsquo;t that problem.
        </p>

        <Callout color={AMBER} title="Do you have this problem?">
          <p style={{ marginBottom: 0 }}>
            Probably not. With batches up to a few thousand, take AdamW or SGD with momentum and a <Link href={`${R}/warm-up-and-cooling`} style={link}>warm-up</Link>. Keep the idea, though: <em>compare each step with the size of what it changes</em>. As a test for a sick network, it&rsquo;s useful at any size.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/only-the-direction", label: "Only the direction counts" }} next={{ href: "/learn/optimisation/whole-matrices", label: "Whole matrices at once" }} />
    </article>
  );
}
