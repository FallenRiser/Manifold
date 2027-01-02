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
import { ViewFieldLab } from "@/components/labs/ViewFieldLab";

export const metadata = {
  title: "How much can one unit see? — Manifold",
  description:
    "The receptive field: how the view of a unit grows from layer to layer, why pooling speeds that up, why three small windows beat one large one, and why the rim of the view counts much less than its middle.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const W = facts.windows as unknown as Record<string, { mean: number; starts: number[]; weights: number; size: number }>;
const codeView = `def view(layers):
    seen, distance = 1, 1
    for window, step in layers:
        seen += (window - 1) * distance        # every further weight reaches one distance further
        distance *= step                       # after a step of 2, neighbours lie twice as far apart
    return seen

three, pooling = (3, 1), (2, 2)
print("one layer of 3:                 ", view([three]))
print("three layers of 3:              ", view([three] * 3))
print("ten layers of 3:                ", view([three] * 10))
print("ten layers, pooling after two:  ", view(([three] * 2 + [pooling]) * 5))

ways = np.array([1])                           # in how many ways does each pixel reach the top?
for layer in range(3):
    ways = np.convolve(ways, [1, 1, 1])
print("ways through three layers of 3: ", ways)`;
const outView = `one layer of 3:                  3
three layers of 3:               7
ten layers of 3:                 21
ten layers, pooling after two:   156
ways through three layers of 3:  [1 3 6 7 6 3 1]`;

export default function TheViewPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>How much can one unit see?</>}
        intro={<>A window of 3 by 3 pixels can&rsquo;t recognise a face. But a unit in layer 20 can. It looks through nineteen layers, and each one makes its view a bit wider.</>}
      />

      <div className="lesson">
        <h2>Looking through layers</h2>
        <p>
          A unit in the first layer sees 3 by 3 pixels. A unit in the second layer sees 3 by 3 <em>units</em> of the first, and each of these sees 3 by 3 pixels, moved by one. Together, that&rsquo;s 5 by 5 pixels. The third layer sees 7 by 7. The piece of the picture that can influence a unit is called its <strong>receptive field</strong>. Let&rsquo;s call it its <em>view</em>.
        </p>
        <p>
          Two pixels more for each layer isn&rsquo;t much. For a view of 224 pixels, you&rsquo;d need 112 layers. That&rsquo;s where the smaller maps come in. After pooling, neighbouring units lie <strong>two</strong> pixels apart, so the next window of 3 reaches twice as far. After the second pooling, four times as far.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Ten layers of 3 by 3 see 21 pixels. If you put a pooling after every second layer, how many do they see?</>}
          options={["About 30", "About 60", "More than 150"]}
          nudge="Locked in. The code below works it out."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Build a view of 7 by 7 in two ways: with one kind of layer only, and with a pooling in it. Which one needs fewer weights? Then add layers and watch the colour: does the rim of the view count as much as the middle?</>}
          insight={<>Three windows of 3 see 7 by 7 with 27 weights, where a single window of 7 needs 49. And the colour shows something that the numbers hide: from the middle, many ways lead to the top, from the rim only one. So a unit <em>can</em> see its whole view, but it mostly looks at the centre.</>}
        >
          <ViewFieldLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeView} />
        <CodeOutput>{outView}</CodeOutput>
        <p>
          The last line counts the ways for one row: 7 for the pixel in the middle and 1 for the outermost. In two directions, it&rsquo;s 49 against 1. In deep networks, the view that really counts is much smaller than the one you work out.
        </p>

        <h2>Several small, or one large?</h2>
        <p>
          Same view, different layers. I built the first part of a digit reader in different ways and measured, five starts each:
        </p>
        <Facts
          head={["First part", "View", "Weights of this part", "Right on new digits"]}
          nums={[1, 2, 3]}
          rows={[["one window of 3", "one of 3", "3"], ["two windows of 3", "two of 3", "5"], ["one window of 5", "one of 5", "5"], ["three windows of 3", "three of 3", "7"], ["one window of 7", "one of 7", "7"]].map(([n, k, v]) => [n, v, big(W[k].weights), share(W[k].mean, 1)])}
        />
        <p>
          A larger view helps a little: from {share(W["one of 3"].mean, 1)} with a view of 3 to about 95% with 5 or 7. But look at the weights. Here, the stacked windows need <em>more</em>, not fewer: {big(W["three of 3"].weights)} against {big(W["one of 7"].weights)}. The single large window reads the picture itself, which has only one map, so it&rsquo;s cheap. Every extra layer turns 12 maps into 12 maps, and that&rsquo;s the expensive part. The saving you&rsquo;ve heard about holds <Link href="/learn/convolutional-networks/lenet-to-vgg" style={link}>between layers with many maps</Link>. And the five starts of each spread over up to 4 points, so most of these differences are luck.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Your network should count cars in aerial photographs. A car is about 40 pixels long, and your units see 15. What&rsquo;s the problem?</>,
            options: ["None, it can put the pieces together at the end", "No unit ever sees a whole car, so none can learn what one looks like", "The network has too many weights"],
            answer: 1,
            explain: <>It might still count roofs or shadows. But first make sure that the view is clearly larger than the thing you&rsquo;re looking for: more layers, or an earlier halving.</>,
          }]}
        />

        <Backlinks items={[{ label: "What depth buys", href: "/learn/architecture-design/what-depth-buys" }, { label: "Pooling", href: `${R}/pooling` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/pooling", label: "Pooling" }} next={{ href: "/learn/convolutional-networks/shared-weights", label: "One big matrix with shared weights" }} />
    </article>
  );
}
