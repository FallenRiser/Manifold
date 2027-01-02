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
import { Facts } from "@/components/textDraw";
import { WindowSizeLab } from "@/components/labs/WindowSizeLab";

export const metadata = {
  title: "The rim, and bigger steps — Manifold",
  description:
    "Padding and stride: why pictures shrink at each layer, how a frame of zeros stops that and what it does to the rim, how longer steps make maps smaller on purpose, and the one formula for the size of everything.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeSize = `def out_size(n, k, padding=0, step=1):
    return (n + 2 * padding - k) // step + 1

print("28 pixels, window of 3, ten layers without padding:")
n, sizes = 28, [28]
for layer in range(10):
    n = out_size(n, 3)
    sizes.append(n)
print("  ", sizes)
print("with one pixel of padding:", out_size(28, 3, padding=1))
print("with padding and steps of 2:", out_size(28, 3, padding=1, step=2))

bright = np.ones((1, 6))                          # an evenly bright row
padded = np.pad(bright, ((0, 0), (1, 1)))
blur = np.array([1, 1, 1]) / 3
print("blurred with padding:", np.round([(padded[0, i:i + 3] * blur).sum() for i in range(6)], 2))`;
const outSize = `28 pixels, window of 3, ten layers without padding:
   [28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8]
with one pixel of padding: 28
with padding and steps of 2: 14
blurred with padding: [0.67 1.   1.   1.   1.   0.67]`;

export default function RimAndStepsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>The rim, and bigger steps</>}
        intro={<>A window of three can&rsquo;t be centred on the outermost pixel. So every layer cuts off a thin frame. After ten layers, a small picture has nothing left.</>}
      />

      <div className="lesson">
        <h2>Shrinking against your will</h2>
        <p>
          A window of 3 by 3 needs a neighbour on every side. The pixels at the rim don&rsquo;t have one. So a picture of 28 by 28 becomes a map of 26 by 26, then 24 by 24, and after ten layers 8 by 8. The rim is also looked at less often than the middle. A corner pixel lies under <em>one</em> window, a pixel in the middle under nine.
        </p>
        <p>
          The usual repair: put a frame of zeros round the picture before the window slides. That&rsquo;s called <strong>padding</strong>. With a window of 3, one pixel on each side is enough to keep the size.
        </p>

        <h2>Shrinking on purpose</h2>
        <p>
          Sometimes you <em>want</em> smaller maps. They cost less work, and each of their pixels stands for a larger piece of the picture. For that, let the window take longer steps, for example two pixels at a time. That&rsquo;s the <strong>stride</strong>. A stride of 2 halves the map in both directions, so a quarter of the numbers is left.
        </p>
        <p>Window, padding and stride together decide the size, by one formula:</p>
        <MathBlock>{String.raw`\text{out} = \left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1`}</MathBlock>
        <p>
          Read it from the inside: the row with its padding is <M>{"n + 2p"}</M> long. The window starts at the left, and its right end can travel <M>{"n + 2p - k"}</M> pixels until it hits the wall. With steps of s, that many steps fit. Plus one for the place where it started.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A row of 10 pixels, a window of 3, no padding, steps of 2. How many results?</>}
          options={["5, half of 10", "4", "3"]}
          nudge="Locked in. Set it up in the lab and count."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Set the step to 2 and look at the last pixel. Then find three different ways to get exactly as many results as pixels. What do they have in common?</>}
          insight={<>With a step of 2 and no padding, the last pixel is never looked at: 4 results. To keep the size with a step of 1, the padding must be half of the window less one: 0 for a window of 1, 1 for 3, 2 for 5. For even windows there&rsquo;s no such number. That&rsquo;s why nearly all windows are odd.</>}
        >
          <WindowSizeLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeSize} />
        <CodeOutput>{outSize}</CodeOutput>

        <h2>What the zeros do</h2>
        <p>
          Look at the last line. An evenly bright row, blurred, should stay evenly bright. With padding, its ends turn darker, because the window sees a black frame that isn&rsquo;t there. Usually that does little harm. But it lets the network find out where the rim is, and in this way it does learn something about places after all.
        </p>
        <Facts
          head={["You want", "Use"]}
          rows={[["keep the size", "window 3 with padding 1, or window 5 with padding 2"], ["halve the size", "window 3, padding 1, stride 2, or pooling"], ["no false rim", "no padding, and accept smaller maps. Or repeat the rim pixels instead of zeros"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A picture of 224 by 224 goes through five layers, each with window 3, padding 1 and stride 2. How large are the maps at the end?</>,
            options: ["214 by 214", "44 by 44", "7 by 7"],
            answer: 2,
            explain: <>Each layer halves: 112, 56, 28, 14, 7. Most well-known networks end at 7 by 7 like this, which is why so many of them want pictures of exactly 224 pixels.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small window that slides", href: `${R}/the-window` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/edges-by-hand", label: "Finding edges by hand" }} next={{ href: "/learn/convolutional-networks/many-filters", label: "Many filters at once" }} />
    </article>
  );
}
