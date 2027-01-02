import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Working in a small space — Manifold",
  description:
    "Latent diffusion: squeeze pictures with an autoencoder first, then diffuse the small code. What it saves, measured on digits with codes of 4, 8 and 16 numbers, why the code may not be too small, and what gets lost in the autoencoder.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.small as unknown as Record<string, { clear: number; far: number; distance: number; "rebuilding error": number }>;
const D = facts.targets as unknown as Record<string, { clear: number; far: number }>;
const codeCost = `print("picture        numbers   as a small code       numbers   smaller by")
for side in [256, 512, 1024]:
    code = side // 8                                            # each side eight times shorter, four or sixteen numbers per place
    for channels in [4, 16]:
        a, b = side * side * 3, code * code * channels
        print(f"{side:4} x {side:<4} {a:12,}   {code} x {code} x {channels:<2} {b:13,}   {a / b:6.0f} times")

# The cost of a look at a transformer with tiles of 2 x 2: each tile looks at each other one
tiles = lambda side: (side // 2) ** 2
print(f"\\n1024 pixels, tiles on the picture itself: {tiles(1024):,}, pairs: {tiles(1024) ** 2:.1e}")
print(f"1024 pixels, tiles on the small code:     {tiles(128):,}, pairs: {tiles(128) ** 2:.1e}")`;
const outCost = `picture        numbers   as a small code       numbers   smaller by
 256 x 256       196,608   32 x 32 x 4          4,096       48 times
 256 x 256       196,608   32 x 32 x 16        16,384       12 times
 512 x 512       786,432   64 x 64 x 4         16,384       48 times
 512 x 512       786,432   64 x 64 x 16        65,536       12 times
1024 x 1024    3,145,728   128 x 128 x 4         65,536       48 times
1024 x 1024    3,145,728   128 x 128 x 16       262,144       12 times

1024 pixels, tiles on the picture itself: 262,144, pairs: 6.9e+10
1024 pixels, tiles on the small code:     4,096, pairs: 1.7e+07`;
const codeTwo = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA

X = load_digits().data / 16
# The same idea in small: squeeze, make up new codes in the small space, and unfold them again
for k in [2, 8, 16, 32]:
    squeeze = PCA(k, random_state=0).fit(X[:1200])
    back = squeeze.inverse_transform(squeeze.transform(X[1200:]))
    print(f"{k:2} numbers instead of 64: error after squeezing and unfolding {((back - X[1200:]) ** 2).mean():.4f}")`;
const outTwo = ` 2 numbers instead of 64: error after squeezing and unfolding 0.0528
 8 numbers instead of 64: error after squeezing and unfolding 0.0255
16 numbers instead of 64: error after squeezing and unfolding 0.0123
32 numbers instead of 64: error after squeezing and unfolding 0.0028`;

export default function ASmallSpacePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Working in a small space</>}
        intro={<>A photo with 1,024 by 1,024 pixels has over three million numbers. Nearly all of them say the same as their neighbour. So why drag them through fifty steps?</>}
      />

      <div className="lesson">
        <h2>First squeeze, then dream</h2>
        <p>
          Large pictures are made in two parts. Part one is an <Link href="/learn/autoencoders/cell-by-cell" style={link}>autoencoder</Link>, trained once and for all: it squeezes a picture into a small code and can unfold it again, so well that you hardly see a difference. Part two is a diffusion model. But it never sees a picture. It learns to make up <strong>codes</strong>. When a new code is finished, the autoencoder unfolds it.
        </p>
        <p>That&rsquo;s called <em>latent diffusion</em>, and it&rsquo;s the reason why such a model fits on a graphics card at home.</p>
        <CodeBlock setup={""} fromScratch={codeCost} />
        <CodeOutput>{outCost}</CodeOutput>
        <p>With attention, the last two lines matter most. Pairs of tiles grow with the square, so the small space saves a factor of four thousand there.</p>

        <h2>Who does what</h2>
        <p>
          The division of labour is clever. The autoencoder takes care of what&rsquo;s <strong>local</strong>: skin, grass, the grain of wood. It doesn&rsquo;t need any imagination for that. The diffusion model takes care of <strong>what is where</strong>. For that, it doesn&rsquo;t need every hair.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The code gets smaller: 16 numbers for a digit, then 8, then 4. What happens?</>}
          options={["The smaller, the better, because it’s easier to learn", "The diffusion model has it easier, but the unfolding gets worse, and at some point that’s what decides", "The size makes no difference"]}
          nudge="Locked in. The table shows both sides."
        />

        <h2>Measured on digits</h2>
        <Facts
          head={["Diffusion works on", "Error of unfolding alone", "Clearly recognised", "Distance to real ones"]}
          nums={[1, 2, 3]}
          rows={[...["4", "8", "16"].map((k) => [`${k} numbers`, Q[k]["rebuilding error"].toFixed(4), share(Q[k].clear), Q[k].far.toFixed(1)]), ["all 64 pixels", "none", share(D["noise, cosine"].clear), D["noise, cosine"].far.toFixed(1)]]}
        />
        <p>
          Every code size beats working on the pixels: {share(Q["4"].clear)} to {share(Q["16"].clear)} clearly recognised, against {share(D["noise, cosine"].clear)} with all 64 pixels, and the distance to real digits falls from {D["noise, cosine"].far.toFixed(1)} to between {Q["16"].far.toFixed(2)} and {Q["4"].far.toFixed(2)}. Going down from 16 numbers to 4 costs a little on both sides: the error of unfolding more than doubles, and so does the distance. So the dreaming gets easier and the unfolding sets the limit, but at 4 numbers, it hasn&rsquo;t yet reached the point where that decides. One warning: all three lie closer to the training digits than new real digits do ({Q["4"].distance.toFixed(2)} to {Q["16"].distance.toFixed(2)} of the usual distance). Part of the quality may be remembering.
        </p>
        <CodeBlock setup={""} fromScratch={codeTwo} />
        <CodeOutput>{outTwo}</CodeOutput>
        <p>The cell shows the first half with <Link href="/learn/pca" style={link}>PCA</Link> as the squeezer. What&rsquo;s lost here can&rsquo;t be brought back by any diffusion model, however good it is.</p>

        <h2>What the code has to be like</h2>
        <ul>
          <li><strong>Without holes.</strong> A <Link href="/learn/autoencoders/holes-in-the-map" style={link}>plain autoencoder</Link> scatters its codes anywhere. So you take a VAE with a <em>very small</em> KL part: just enough order, hardly any blur.</li>
          <li><strong>Sharp.</strong> Pixel errors alone blur. So a <Link href="/learn/gans" style={link}>detective</Link> from the GAN world is trained with it, which punishes blurred textures.</li>
          <li><strong>Of size 1.</strong> The diffusion expects numbers with a spread of about 1. So the codes are divided by their spread. If you forget that, the noise is far too strong or too weak.</li>
          <li><strong>Still a picture.</strong> The code keeps its layout, only coarser: 128 by 128 places. So convolutions and tiles still make sense.</li>
        </ul>

        <h2>Where you see the seam</h2>
        <p>
          Small writing and distant faces come out crippled in many generated pictures. Often it&rsquo;s not the diffusion model&rsquo;s fault. A face of 24 pixels is only 3 by 3 places in the code, and even a <em>real</em> photo comes back crippled when it&rsquo;s squeezed and unfolded once. Newer models use 16 numbers per place instead of 4, and that&rsquo;s one of the reasons why they can write.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your generated pictures have smeared small letters. How do you find out in a minute whether the diffusion model or the autoencoder is to blame?</>,
            options: ["Train both again", "Send a real photo with small letters through the autoencoder only and look at the result", "Make more steps"],
            answer: 1,
            explain: <>If the letters are smeared there already, no diffusion model in the world can help. You&rsquo;ve tested one part alone, <Link href="/learn/deep-learning-in-practice" style={link}>as always when looking for a fault</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Two failures of the VAE", href: "/learn/autoencoders/two-failures" }, { label: "Beyond PCA", href: "/learn/autoencoders/beyond-pca" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/guidance", label: "Pushing towards a label" }} next={{ href: "/learn/diffusion/from-words", label: "From words to pictures" }} />
    </article>
  );
}
