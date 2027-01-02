import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "From LeNet to VGG — Manifold",
  description:
    "Three famous networks and what each of them added: LeNet's plan, AlexNet's size, and VGG's discovery that small windows stacked deep beat large ones. With their weights counted by hand and a test of small against large windows.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const W = facts.windows as unknown as Record<string, { mean: number; weights: number }>;
const codeCount = `def conv(k, maps_in, maps_out):
    return (k * k * maps_in + 1) * maps_out

def dense(numbers_in, units):
    return (numbers_in + 1) * units

lenet = conv(5, 1, 6) + conv(5, 6, 16) + dense(400, 120) + dense(120, 84) + dense(84, 10)
print(f"LeNet-5 (1998): {lenet:>12,}")

vgg, maps = 0, 3
for block, count in [(64, 2), (128, 2), (256, 3), (512, 3), (512, 3)]:
    for _ in range(count):
        vgg += conv(3, maps, block)
        maps = block
windows = vgg
vgg += dense(512 * 7 * 7, 4096) + dense(4096, 4096) + dense(4096, 1000)
print(f"VGG-16  (2014): {vgg:>12,}")
print(f"   of these in the windows: {windows / vgg:.0%}, in the first plain layer: {dense(512 * 7 * 7, 4096) / vgg:.0%}")`;
const outCount = `LeNet-5 (1998):       61,706
VGG-16  (2014):  138,357,544
   of these in the windows: 11%, in the first plain layer: 74%`;

export default function LenetToVggPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>From LeNet to VGG</>}
        intro={<>In 1998, a network read cheques for American banks. Then hardly anything happened for fourteen years. In 2012, one with the same plan and a thousand times more weights changed everything.</>}
      />

      <div className="lesson">
        <h2>1998: the plan</h2>
        <p>
          <strong>LeNet-5</strong> read handwritten digits on cheques, millions a day. Its plan is the one you&rsquo;ve built in the last chapters: windows, pooling, more windows, pooling, and a few plain layers at the end. Maps get smaller, and there are more of them. It has about 60,000 weights, and you <Link href={`${R}/sizes-by-hand`} style={link}>counted them by hand</Link>.
        </p>
        <p>
          So the idea was there. Why did it take until 2012 to conquer the world? Because for larger pictures, two things were missing: enough labelled photos, and computers fast enough to use them.
        </p>

        <h2>2012: the size</h2>
        <p>
          Every year there was a contest: 1.2 million photos, 1,000 classes, from goldfish to grand piano. The best programs with filters made by hand had an error of 26%. In 2012, <strong>AlexNet</strong> came in with 15%. Second place had 26.
        </p>
        <p>
          Its plan was LeNet&rsquo;s. What was new: 60 million weights, trained on two graphics cards meant for games. ReLU instead of tanh, so that the <Link href="/learn/optimisation/fading-gradients" style={link}>lesson didn&rsquo;t fade</Link>. Dropout in the large plain layers. And pictures that were <Link href={`${R}/bending`} style={link}>moved and mirrored</Link>. None of these was invented for it. Together they were enough.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>AlexNet began with windows of 11 by 11. Two years later, VGG used only windows of 3 by 3, but many more layers. To see 7 by 7 pixels: which way needs fewer weights?</>}
          options={["One window of 7", "Three layers of windows of 3", "Both the same"]}
          nudge="Locked in. The table has the count and a test."
        />

        <h2>2014: small and deep</h2>
        <p>
          The people behind <strong>VGG</strong> asked a simple question: do we need large windows at all? Two windows of 3 on top of each other <Link href={`${R}/the-view`} style={link}>see as much</Link> as one of 5, three see as much as one of 7. They need fewer weights, and there&rsquo;s a bend after each. So they built a network from nothing but 3 by 3, up to 19 layers deep, and it was one of the best of its year.
        </p>
        <p>My own small test on moving digits, with the same view for each pair:</p>
        <Facts
          head={["To see", "one large window", "", "several of 3", ""]}
          nums={[1, 2, 3, 4]}
          rows={[["5 pixels", `${big(W["one of 5"].weights)} weights`, share(W["one of 5"].mean, 1), `${big(W["two of 3"].weights)} weights`, share(W["two of 3"].mean, 1)], ["7 pixels", `${big(W["one of 7"].weights)} weights`, share(W["one of 7"].mean, 1), `${big(W["three of 3"].weights)} weights`, share(W["three of 3"].mean, 1)]]}
        />
        <p>
          Two surprises. First, my small windows need <em>more</em> weights, not fewer: {big(W["two of 3"].weights)} against {big(W["one of 5"].weights)}, and {big(W["three of 3"].weights)} against {big(W["one of 7"].weights)}. VGG&rsquo;s saving holds between two layers that both have many maps. From 12 maps to 12 maps, three windows of 3 cost 3 &times; 9 &times; 144 = 3,888 weights, and one window of 7 costs 49 &times; 144 = 7,056. My first part reads the picture itself, with one map, so the large window is cheap there, and each extra layer is the expensive one. That&rsquo;s also why many later networks, ResNet among them, start with one window of 7 and only then stack small ones. Second, the stacked windows are a little better, perhaps because of the extra bends. But each pair was measured with five starts that spread over up to 4 points, so for 5 pixels, it&rsquo;s a tie.
        </p>

        <h2>Where the weights are</h2>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>
        <p>
          138 million weights, and three quarters of them sit in <em>one</em> layer: the first plain one, where 512 maps of 7 by 7 meet 4,096 units. The thirteen layers of windows, which do all the seeing, need 11%. That was VGG&rsquo;s great weakness, and the next networks attacked exactly there. They took the <Link href={`${R}/pooling`} style={link}>mean of each map</Link> instead.
        </p>

        <Facts
          head={["", "LeNet-5", "AlexNet", "VGG-16"]}
          rows={[["Year", "1998", "2012", "2014"], ["Layers with weights", "5", "8", "16"], ["Weights", "62,000", "60 million", "138 million"], ["Windows", "5 × 5", "11, 5 and 3", "only 3 × 3"], ["What it taught us", "the plan", "size and data matter", "small and deep beats large and flat"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>If deeper is better, why did VGG stop at 19 layers?</>,
            options: ["More didn’t fit into the memory", "Deeper versions got worse, even on their training pictures", "Nobody tried"],
            answer: 1,
            explain: <>That was the puzzle of the year 2014. The answer came a year later, and it has <Link href={`${R}/residual`} style={link}>its own page</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "How much can one unit see?", href: `${R}/the-view` }, { label: "Sizes and weights by hand", href: `${R}/sizes-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/where-it-looks", label: "Where is it looking?" }} next={{ href: "/learn/convolutional-networks/one-pixel", label: "Windows of one pixel" }} />
    </article>
  );
}
