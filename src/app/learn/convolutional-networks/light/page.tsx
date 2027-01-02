import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SplitWindowLab } from "@/components/labs/SplitWindowLab";

export const metadata = {
  title: "Light networks for phones — Manifold",
  description:
    "Depthwise separable convolution: one window for each map, then a mix of single pixels, for nearly nine times fewer weights. What it saves on paper, what it costs in accuracy, measured, and why fewer multiplications doesn't always mean faster.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.light as unknown as Record<string, { mean: number; starts: number[]; size: number }>;
const codeSplit = `rng = np.random.default_rng(0)
maps_in, maps_out, k = 64, 128, 3

full = k * k * maps_in * maps_out
one_each = k * k * maps_in                    # one window for each map, on its own
mix = maps_in * maps_out                      # then mix the maps, pixel by pixel
print(f"full window: {full:,}   split: {one_each:,} + {mix:,} = {one_each + mix:,}   {full / (one_each + mix):.1f} times fewer")

# The split version on a small example: 2 maps in, 3 out
maps = rng.random(size=(2, 6, 6))
windows = rng.normal(size=(2, 3, 3))          # one for each map
mixing = rng.normal(size=(3, 2))
looked = np.array([[[(maps[m, y:y + 3, x:x + 3] * windows[m]).sum() for x in range(4)] for y in range(4)] for m in range(2)])
result = np.einsum("om,myx->oyx", mixing, looked)

# The same as a full layer whose windows are all built from those pieces:
big = np.einsum("om,mij->omij", mixing, windows)
check = np.array([[[(maps[:, y:y + 3, x:x + 3] * big[o]).sum() for x in range(4)] for y in range(4)] for o in range(3)])
print("a full layer with special windows gives the same:", np.allclose(result, check))`;
const outSplit = `full window: 73,728   split: 576 + 8,192 = 8,768   8.4 times fewer
a full layer with special windows gives the same: True`;

export default function LightPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Light networks for phones</>}
        intro={<>Your phone recognises faces without asking a computing centre, and without a hot battery. It does it by taking the window apart.</>}
      />

      <div className="lesson">
        <h2>One window, two jobs</h2>
        <p>
          An ordinary window of 3 by 3 through 64 maps does two things in one sum. It looks at the <strong>neighbours</strong>, and it <strong>mixes the maps</strong>. For 128 such windows, that takes <M>{String.raw`9\cdot 64\cdot 128 = 73{,}728`}</M> weights.
        </p>
        <p>Now do the two jobs one after the other:</p>
        <ol>
          <li><strong>Look:</strong> one window of 3 by 3 for each map, on its own. No mixing. That&rsquo;s <M>{String.raw`9\cdot 64 = 576`}</M> weights.</li>
          <li><strong>Mix:</strong> 128 <Link href={`${R}/one-pixel`} style={link}>windows of one pixel</Link>. No looking around. That&rsquo;s <M>{String.raw`64\cdot 128 = 8{,}192`}</M>.</li>
        </ol>
        <p>
          Together 8,768 weights instead of 73,728. You add two small numbers instead of multiplying them. It&rsquo;s called a <strong>depthwise separable convolution</strong>, and it&rsquo;s the heart of MobileNet and its relatives.
        </p>
        <MathBlock>{String.raw`\frac{\text{split}}{\text{full}} = \frac{k^2 a + ab}{k^2 ab} = \frac1b + \frac1{k^2}`}</MathBlock>

        <PredictPrompt
          accent={AQUA}
          prompt={<>With windows of 3 by 3 and very many maps: how many times fewer weights can this trick save at most?</>}
          options={["3 times", "9 times", "There’s no limit"]}
          nudge="Locked in. Turn up the number of maps in the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Raise the number of maps and watch the saving. Then make the window larger. Where do most of the remaining weights sit, in the looking or in the mixing?</>}
          insight={<>The saving comes close to 9 for windows of 3 and never passes it. With 7 by 7 it&rsquo;s almost 49. Nearly all remaining weights sit in the mixing, over 90%. So once a layer is split, a large window costs almost nothing. That&rsquo;s why large windows have come back in the newest networks.</>}
        >
          <SplitWindowLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeSplit} />
        <CodeOutput>{outSplit}</CodeOutput>
        <p>
          The last line shows what you give up. A split layer is a full layer in which every window through map m has the <em>same shape</em>, only stronger or weaker. It can&rsquo;t look for an upright edge in map 5 for one output and for a lying edge in map 5 for another.
        </p>

        <h2>Measured</h2>
        <Facts
          head={["Network on moving digits", "Weights", "Right on new digits"]}
          nums={[1, 2]}
          rows={[["full windows", big(L.full.size), share(L.full.mean, 1)], ["split windows, same number of maps", big(L.light.size), share(L.light.mean, 1)], ["split windows, more maps", big(L["light, wider"].size), share(L["light, wider"].mean, 1)]]}
        />
        <p>
          Split with the same number of maps, the network has about a sixth of the weights ({big(L.light.size)} against {big(L.full.size)}) and loses {((L.full.mean - L.light.mean) * 100).toFixed(1)} points. Give it more maps until the weights are nearly the same again, and it comes back to {share(L["light, wider"].mean, 1)}, within the spread of the five starts. So the split layer isn&rsquo;t worse for each weight. The same budget simply buys more maps.
        </p>

        <h2>Fewer multiplications, but faster?</h2>
        <p>
          Not always. A graphics card is made for one huge multiplication. Many tiny ones, one for each map, keep it waiting. On a large card, a split network with a ninth of the multiplications may be hardly faster than a full one. On the processor of a phone, it is. So measure the <em>time</em>, on the device that will run it. Multiplications are only an estimate.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A layer turns 3 colour channels into 16 maps. Is it worth splitting?</>,
            options: ["Yes, nine times fewer weights", "Hardly: there’s next to nothing to save, and it would see only three window shapes", "It’s impossible"],
            answer: 1,
            explain: <>A full layer has 432 weights here. The split one would have 75, but with only one window for red, one for green and one for blue. That&rsquo;s why light networks begin with an ordinary layer.</>,
          }]}
        />

        <Backlinks items={[{ label: "Windows of one pixel", href: `${R}/one-pixel` }, { label: "Rank and what it saves", href: "/learn/math-foundations/svd" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/residual", label: "Residual networks, in place" }} next={{ href: "/learn/convolutional-networks/modern", label: "What modern ones kept" }} />
    </article>
  );
}
