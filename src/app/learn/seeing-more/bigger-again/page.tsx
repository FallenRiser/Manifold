import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { BiggerAgainLab } from "@/components/labs/BiggerAgainLab";

export const metadata = {
  title: "Making pictures bigger again — Manifold",
  description:
    "Upsampling in networks: copying, blending, and transposed convolution, worked out by hand. Where the checkerboard pattern comes from and why most people enlarge first and convolve afterwards.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeUp = `import numpy as np

small = np.array([1.0, 3.0, 2.0])

copy = np.repeat(small, 2)
print("copied:     ", copy)
places = (np.arange(6) + 0.5) / 2 - 0.5                 # where the new points lie among the old ones
print("blended:    ", np.interp(places, [0, 1, 2], small).round(2))

def transposed(x, window, stride):                      # each number stamps the window onto the output
    out = np.zeros((len(x) - 1) * stride + len(window))
    for i, v in enumerate(x):
        out[i * stride:i * stride + len(window)] += v * np.array(window)
    return out
print("stamped, window 2, stride 2:", transposed(small, [1.0, 1.0], 2))
print("stamped, window 3, stride 2:", transposed(small, [1.0, 1.0, 1.0], 2))
flat = np.ones(6)
print("\\na flat picture, window 3, stride 2:", transposed(flat, [1.0, 1.0, 1.0], 2))
print("a flat picture, window 4, stride 2:", transposed(flat, [1.0, 1.0, 1.0, 1.0], 2))`;
const outUp = `copied:      [1. 1. 3. 3. 2. 2.]
blended:     [1.   1.5  2.5  2.75 2.25 2.  ]
stamped, window 2, stride 2: [1. 1. 3. 3. 2. 2.]
stamped, window 3, stride 2: [1. 1. 4. 3. 5. 2. 2.]

a flat picture, window 3, stride 2: [1. 1. 2. 1. 2. 1. 2. 1. 2. 1. 2. 1. 1.]
a flat picture, window 4, stride 2: [1. 1. 2. 2. 2. 2. 2. 2. 2. 2. 2. 2. 1. 1.]`;

export default function BiggerAgainPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Making pictures bigger again</>}
        intro={<>Pooling has turned 32 by 32 into 8 by 8. Now you need 32 by 32 again. Where are the missing numbers supposed to come from?</>}
      />

      <div className="lesson">
        <h2>Three ways</h2>
        <Facts
          head={["Way", "What it does", "Weights"]}
          rows={[["copy", "each number becomes a square of 2 by 2 equal ones", "none"], ["blend", "in between, the new numbers are mixed from their neighbours", "none"], ["stamp (transposed convolution)", "each number presses a learned pattern onto the larger picture, and overlaps add up", "learned"]]}
        />
        <p>
          The third one is a convolution in reverse. There, a window of nine numbers becomes one. Here, one number becomes nine. It <strong>isn&rsquo;t</strong> the inverse, though. What pooling has thrown away doesn&rsquo;t come back. In some libraries it&rsquo;s misleadingly called &ldquo;deconvolution&rdquo;.
        </p>

        <h2>By hand, in one dimension</h2>
        <CodeBlock setup={""} fromScratch={codeUp} />
        <CodeOutput>{outUp}</CodeOutput>
        <p>
          Look at window 3 with stride 2: the stamps overlap at every second place, and there two numbers get added. A completely flat picture turns into 1, 1, 2, 1, 2, 1, &hellip; In two dimensions, that&rsquo;s a <strong>checkerboard</strong>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>With which window size does a stride of 2 give no such pattern?</>}
          options={["3", "4, because it can be divided by 2", "5"]}
          nudge="Locked in. Try it in the lab with a flat picture."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Choose the flat picture and stamp it with window 3. Then with window 4. Where&rsquo;s the pattern gone? Then take the digit and compare copying, blending and stamping.</>}
          insight={<>With window 3 and stride 2, inner places get one, two or four stamps, depending on where they lie. So even a flat grey gets a pattern. With window 4, every inner place gets exactly four. The network could learn to balance it out, but it doesn&rsquo;t always do so completely, and in early generated pictures you can see the little squares.</>}
        >
          <BiggerAgainLab />
        </LabFrame>

        <h2>What people take</h2>
        <p>
          Most simply: <strong>enlarge by copying or blending, then an ordinary convolution</strong> of 3 by 3. The enlarging makes room, the convolution fills in sensible values, and no pattern arises. If you do stamp, choose the window as a multiple of the stride: 2 with 2, or 4 with 2.
        </p>
        <p>
          And with none of the three do the fine details come back. For that, you need the originals. That&rsquo;s the idea of the <Link href={`${R}/u-net`} style={link}>U-Net</Link>.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A transposed convolution with window 4, stride 2 and no padding gets a row of 8 numbers. How long is the output?</>,
            options: ["16", "18", "20"],
            answer: 1,
            explain: <>(8 &minus; 1) &middot; 2 + 4 = 18. With a padding of 1, one number is cut off at each end, and 16 are left. That&rsquo;s the usual setting for doubling.</>,
          }]}
        />

        <Backlinks items={[{ label: "Sizes and weights by hand", href: "/learn/convolutional-networks/sizes-by-hand" }, { label: "One big matrix", href: "/learn/convolutional-networks/shared-weights" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/every-pixel", label: "A label for every pixel" }} next={{ href: "/learn/seeing-more/u-net", label: "U-Net" }} />
    </article>
  );
}
