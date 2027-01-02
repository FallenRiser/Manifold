import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { TileWordsLab } from "@/components/labs/TileWordsLab";

export const metadata = {
  title: "Patches as words — Manifold",
  description:
    "The vision transformer: cut a picture into tiles, turn each into a vector, add its place, and let attention do the rest. What it no longer knows about pictures, how the cost grows with small tiles, and a complete version in PyTorch.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeTiles = `import numpy as np
from sklearn.datasets import load_digits

picture = load_digits().images[3] / 16                       # 8 by 8 pixels
tile = 4
words = np.array([picture[y:y + tile, x:x + tile].flatten() for y in range(0, 8, tile) for x in range(0, 8, tile)])
print("a picture of", picture.shape, "becomes a sentence of", words.shape[0], "words with", words.shape[1], "numbers each")

print("\\npicture   tile   words    pairs that look at each other")
for side in [224, 1024]:
    for t in [32, 16, 8]:
        n = (side // t) ** 2
        print(f"{side:5} {t:7} {n:7,} {n * n:14,}")`;
const outTiles = `a picture of (8, 8) becomes a sentence of 4 words with 16 numbers each

picture   tile   words    pairs that look at each other
  224      32      49          2,401
  224      16     196         38,416
  224       8     784        614,656
 1024      32   1,024      1,048,576
 1024      16   4,096     16,777,216
 1024       8  16,384    268,435,456`;
const torchVit = `class PictureTransformer(nn.Module):
    def __init__(self, side=20, tile=4, d=48, kinds=10):
        super().__init__()
        self.into = nn.Conv2d(1, d, tile, stride=tile)                  # cutting and turning into vectors, in one go
        self.where = nn.Parameter(torch.randn((side // tile) ** 2, d) * 0.02)      # a learned vector for each place
        layer = nn.TransformerEncoderLayer(d, 4, 2 * d, dropout=0, activation="gelu", batch_first=True, norm_first=True)
        self.body = nn.TransformerEncoder(layer, 2)
        self.end = nn.Linear(d, kinds)

    def forward(self, x):                                               # (batch, 1, 20, 20)
        words = self.into(x).flatten(2).transpose(1, 2)                 # (batch, 25, 48): a sentence of 25 tiles
        return self.end(self.body(words + self.where).mean(dim=1))`;

export default function PatchesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Patches as words</>}
        intro={<>A transformer reads words. So cut the picture into tiles, lay them in a row, and pretend it&rsquo;s a sentence. It sounds like a joke, and it works.</>}
      />

      <div className="lesson">
        <h2>From a picture to a sentence</h2>
        <p>Take a picture of 224 by 224 pixels and cut it into tiles of 16 by 16. That gives 14 by 14 = 196 tiles. Then:</p>
        <ol>
          <li>Write out each tile as a row of numbers (16 &middot; 16 &middot; 3 = 768) and multiply it by a matrix. That&rsquo;s its <strong>word vector</strong>.</li>
          <li>Add a vector for its <Link href="/learn/attention-and-transformers/no-order" style={link}>place</Link>.</li>
          <li>From here on, it&rsquo;s an ordinary <Link href="/learn/attention-and-transformers/the-encoder" style={link}>encoder</Link>: attention, small networks, shortcuts.</li>
          <li>At the end, the mean over all tiles, and a layer with the scores.</li>
        </ol>
        <p>That&rsquo;s the <strong>vision transformer</strong>, ViT for short. Nothing in it slides, nothing gets pooled.</p>
        <CodeBlock fromScratch={torchVit} />
        <p>There&rsquo;s a convolution in the first line after all. But its stride is as large as its window. So it only cuts and multiplies, and no window overlaps another.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You shuffle the tiles of all pictures in the same way, and train a ViT that has <em>no</em> vectors for the places. What does it notice?</>}
          options={["It fails completely", "Nothing at all. Without places, it sees a bag of tiles anyway", "It gets a little worse"]}
          nudge="Locked in. Shuffle the tiles in the lab and see what you yourself can still recognise."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Shuffle the tiles and try to recognise the digit. Then change the size of the tiles: with which one is it easiest for you, and how many pairs does the network have to look at then?</>}
          insight={<>Small tiles keep the shape, but the number of pairs grows with the <em>fourth</em> power of how finely you cut: half the tile, four times the words, sixteen times the pairs. And shuffled tiles show what a transformer sees without places: the same pieces, in no order at all.</>}
        >
          <TileWordsLab />
        </LabFrame>

        <h2>What it doesn&rsquo;t know any more</h2>
        <Facts
          head={["A convolution knows from the start", "A ViT has to learn it"]}
          rows={[["pixels next to each other belong together", "every tile looks at every other one, near or far"], ["an edge is an edge, no matter where", "each place has its own vector"], ["first small things, then large ones", "even the first layer sees the whole picture"]]}
        />
        <p>That&rsquo;s a loss with little data and a freedom with a lot of it. Which one weighs more? <Link href={`${R}/transformer-or-convolution`} style={link}>Measured on the next page</Link>.</p>

        <CodeBlock setup={""} fromScratch={codeTiles} />
        <CodeOutput>{outTiles}</CodeOutput>
        <p>The cost of small tiles is brutal. That&rsquo;s why there are versions in which tiles look only at their neighbourhood, and the neighbourhood is moved by half a window from layer to layer (Swin). And with that, a piece of convolution is back again.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Your ViT was trained with 224 pixels and tiles of 16. Now you want to use it with 384 pixels. What fits, and what doesn&rsquo;t?</>,
            options: ["Nothing fits", "All weights fit, only the vectors for the places are too few: 196 instead of 576", "Everything fits"],
            answer: 1,
            explain: <>Attention doesn&rsquo;t care how many words there are. The place vectors are laid out as a map of 14 by 14 and enlarged to 24 by 24, by <Link href={`${R}/bigger-again`} style={link}>blending</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Attention has no order", href: "/learn/attention-and-transformers/no-order" }, { label: "Text as numbers", href: "/learn/text-as-numbers" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/which-one-is-which", label: "Which one is which?" }} next={{ href: "/learn/seeing-more/transformer-or-convolution", label: "Transformer or convolution?" }} />
    </article>
  );
}
