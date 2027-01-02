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
import { Facts } from "@/components/textDraw";
import { LayerSlopeLab } from "@/components/labs/LayerSlopeLab";

export const metadata = {
  title: "Gradients that fade — Manifold",
  description:
    "On its way back through a network, the gradient is multiplied once in every layer. If the factor is a bit below one, the first layers get almost nothing. What vanishing gradients look like, how to measure them, and what to change first.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.fade as unknown as Record<string, number[]>;
const sci = (v: number) => (v >= 0.001 ? v.toFixed(4) : v.toExponential(1).replace(/e-(\d+)/, (_, d) => " × 10⁻" + [...d].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("")));
const codeFade = `def first_layer_share(factor, layers):
    """Each layer on the way back multiplies the gradient by the same factor."""
    share = 1.0
    for _ in range(layers - 1):
        share = share * factor
    return share

print("factor   5 layers   10 layers   30 layers")
for factor in [0.25, 0.8, 1.0, 1.2]:
    row = [first_layer_share(factor, n) for n in [5, 10, 30]]
    print(f"{factor:6}   {row[0]:8.2g}   {row[1]:9.2g}   {row[2]:9.2g}")

# A gradient that is a million times too small asks for a step a million times as large.
step_size = 0.1
gradient = first_layer_share(0.25, 10)
print("a step in layer 1 moves its weights by about", f"{step_size * gradient:.1e}")`;
const outFade = `factor   5 layers   10 layers   30 layers
  0.25     0.0039     3.8e-06     3.5e-18
   0.8       0.41        0.13      0.0015
   1.0          1           1           1
   1.2        2.1         5.2       2e+02
a step in layer 1 moves its weights by about 3.8e-07`;

export default function FadingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Gradients that fade</>}
        intro={<>Ten layers deep, the last layer learns happily and the first one sits still. Nothing is broken, there&rsquo;s no error message. The news about the mistake just never arrives.</>}
      />

      <div className="lesson">
        <h2>Whispering down the line</h2>
        <p>
          Ten people stand in a row. The last one hears a message and whispers it to the next, a bit more quietly each time. How much does the first one hear? That&rsquo;s how the gradient travels. It starts at the loss and goes back through the layers, and each layer multiplies it by a factor: its weights times the slope of its activation function.
        </p>
        <p>
          If the factor is 0.8, that sounds harmless. After ten layers it&rsquo;s <M>{String.raw`0.8^9 \approx 0.13`}</M>, and after thirty it&rsquo;s 0.0015. If it&rsquo;s 0.25, which is the <em>best</em> a sigmoid can do, ten layers leave <M>{String.raw`0.25^9 \approx 0.000004`}</M>.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Each layer passes on 80% of the gradient. From how many layers on does the first one get less than a thousandth?</>}
          options={["About 10", "About 32", "Over 1,000"]}
          nudge="Locked in. The lab opens with 0.8 and 10 layers."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start with a factor of 0.8 and add layers until the bars turn red. Then set 10 layers and lower the factor to 0.25. Now go the other way: what happens at 1.2? And at exactly 1?</>}
          insight={<>0.8 with 30 layers leaves 0.0015, and with 0.25, ten layers are enough to leave 0.0000038. At 1.2 it goes the other way and the first layer gets 198 times too much with 30 layers. Only close to 1 does every layer get something useful. That&rsquo;s the goal of every trick you&rsquo;ll see: keep the factor near 1.</>}
        >
          <LayerSlopeLab />
        </LabFrame>

        <h2>In a real network</h2>
        <p>I built three networks with ten layers for reading digits and measured how large the gradient is in each layer, before the first step of training:</p>
        <Facts head={["Layer", "Sigmoid", "tanh", "ReLU"]} nums={[1, 2, 3]} rows={[0, 2, 4, 6, 8, 9].map((i) => [i === 0 ? "1 (next to the input)" : i === 9 ? "10 (next to the loss)" : String(i + 1), sci(F.sigmoid[i]), sci(F.tanh[i]), sci(F.relu[i])])} />
        <p>
          With the sigmoid, the first layer gets about {Math.round(F.sigmoid[9] / F.sigmoid[0] / 1000).toLocaleString("en-US")} thousand times less than the last one. With tanh and ReLU, all layers get about the same. Nothing else was changed, only the activation function and the start that fits it.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeFade} />
        <CodeOutput>{outFade}</CodeOutput>
        <p>
          Such a step is lost in the rounding of the computer. The first layers keep their random start, and the last layers have to make do with what random layers hand them.
        </p>

        <h2>How to notice it</h2>
        <ul>
          <li>The loss falls a little at the beginning and then stays flat, far from where it should be.</li>
          <li>Print the size of the gradient <strong>for each layer</strong>. If it falls by a factor of 10 or more from layer to layer, you&rsquo;ve found it.</li>
          <li>Compare the first layer&rsquo;s weights with those at the start. If they haven&rsquo;t moved, that layer isn&rsquo;t learning.</li>
        </ul>

        <h2>What to change, in this order</h2>
        <ol>
          <li><strong>The activation function.</strong> ReLU and its relatives have slope 1 where they&rsquo;re active.</li>
          <li><strong>The start.</strong> <Link href="/learn/initialisation-and-normalisation/he" style={link}>He or Xavier</Link> choose the size of the first weights so that the factor is close to 1.</li>
          <li><strong>A shortcut.</strong> <Link href="/learn/architecture-design/skip-connections" style={link}>Skip connections</Link> give the gradient a way round each block.</li>
          <li><strong>Normalisation.</strong> <Link href="/learn/initialisation-and-normalisation" style={link}>Batch or layer normalisation</Link> keeps the sizes in order during training too.</li>
        </ol>

        <Callout color={AMBER} title="It isn't on this list: another optimiser">
          <p style={{ marginBottom: 0 }}>
            Adam divides each slope by its own usual size, so it seems made for tiny gradients. It does help a little, and it isn&rsquo;t the cure. Two pages on, you&rsquo;ll see <Link href={`${R}/gradient-or-optimiser`} style={link}>both measured side by side</Link>.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Why it happens, layer by layer", href: "/learn/backpropagation/vanishing-gradients" }, { label: "What depth did to sigmoid and tanh", href: "/learn/activation-functions/what-depth-did" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/descent-by-hand", label: "Descent by hand" }} next={{ href: "/learn/optimisation/exploding-gradients", label: "Gradients that blow up" }} />
    </article>
  );
}
