import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PixelMaskLab } from "@/components/labs/PixelMaskLab";

export const metadata = {
  title: "U-Net — Manifold",
  description:
    "The hourglass with shortcuts: shrink to understand, enlarge to place, and hand the fine maps across. Built in PyTorch in 25 lines and measured against the same network without shortcuts and against a coarse map.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q_ = { "pixels right": number; digits: number; ink: number; weights: number };
const Q = facts.masks as unknown as Record<string, Q_>;
const NOTHING = (facts.masks as unknown as Record<string, number>)["nothing everywhere"];
const torchUnet = `def double(a, b):
    return nn.Sequential(nn.Conv2d(a, b, 3, padding=1), nn.ReLU(), nn.Conv2d(b, b, 3, padding=1), nn.ReLU())

class UNet(nn.Module):
    def __init__(self, kinds=11, w=16):
        super().__init__()
        self.top, self.middle, self.bottom = double(1, w), double(w, 2 * w), double(2 * w, 4 * w)
        self.up1 = double(4 * w + 2 * w, 2 * w)                     # what comes from below, plus what comes across
        self.up2 = double(2 * w + w, w)
        self.end = nn.Conv2d(w, kinds, 1)

    def forward(self, x):                                           # sizes for a tray of 32 x 32
        a = self.top(x)                                             # 32 x 32, fine
        b = self.middle(F.max_pool2d(a, 2))                         # 16 x 16
        c = self.bottom(F.max_pool2d(b, 2))                         #  8 x  8, sees a lot
        bigger = lambda q: F.interpolate(q, scale_factor=2, mode="bilinear")
        d = self.up1(torch.cat([bigger(c), b], dim=1))              # 16 x 16: meaning from below, details from the left
        e = self.up2(torch.cat([bigger(d), a], dim=1))              # 32 x 32
        return self.end(e)                                          # eleven scores for each pixel`;

export default function UNetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>U-Net</>}
        intro={<>At the bottom, the network knows what it is. At the top, it knows where it is. Lay a few bridges between the two, and you have one of the most used networks there is.</>}
      />

      <div className="lesson">
        <h2>Down, up, and across</h2>
        <p>
          The left side is an ordinary convolutional network: windows, pooling, windows, pooling. The maps get smaller and see more and more. The right side makes them larger again, step by step. Drawn on paper, it looks like a U.
        </p>
        <p>
          Now the bridges. At each size, the fine map from the left is <strong>laid beside</strong> the enlarged map from below, as additional channels. The next convolution sees both: &ldquo;there&rsquo;s a 3 somewhere here&rdquo; from below, and &ldquo;there&rsquo;s an edge exactly here&rdquo; from the left.
        </p>
        <CodeBlock fromScratch={torchUnet} />
        <p>
          In a <Link href="/learn/convolutional-networks/residual" style={link}>residual network</Link>, the shortcut is <em>added</em>. Here it&rsquo;s <em>appended</em>, and the next layer decides for itself how much of it it needs.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You leave the bridges out and keep the rest. What happens to the mask?</>}
          options={["Nothing, the information comes through the bottom as well", "The digit is recognised, but the strokes get imprecise", "Nothing at all is recognised any more"]}
          nudge="Locked in. The lab has all three networks."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Choose a tray with small digits and switch between the three networks. Look at the thin places: the bar of a 7, the hole of an 8. Which network closes the hole?</>}
          insight={<>The coarse map knows what lies where, but its strokes are blobs. Unfolding step by step helps with the ink, and still the fine edges are guesswork. With the bridges, they&rsquo;re sharp. What was squeezed away on the left doesn&rsquo;t have to be invented on the right, it&rsquo;s simply handed across.</>}
        >
          <PixelMaskLab />
        </LabFrame>

        <h2>Measured</h2>
        <Facts
          head={["300 trays, three starts", "Overlap, mean of the ten digits", "Overlap of ink against nothing", "Weights"]}
          nums={[1, 2, 3]}
          rows={([["only coarse", "coarse map, simply enlarged"], ["without shortcuts", "hourglass without shortcuts"], ["U-Net", "U-Net"]] as const).map(([k, n]) => [n, share(Q[k].digits), share(Q[k].ink), big(Q[k].weights)])}
        />
        <p>Look at the last column first: all three have about the same number of weights. The bridges cost about 11,500 more and bring {Math.round((Q["U-Net"].digits - Q["without shortcuts"].digits) * 100)} points on the digits. Without them, unfolding in steps names the digits no better than simply enlarging the coarse map. Always &ldquo;nothing&rdquo; would get {share(NOTHING)} of the pixels right, by the way.</p>

        <h2>Where you find it everywhere</h2>
        <ul>
          <li><strong>Medicine.</strong> It was built for that in 2015, for cells under a microscope, with 30 training pictures. With so few, <Link href="/learn/convolutional-networks/bending" style={link}>bending the pictures</Link> did the rest.</li>
          <li><strong>Diffusion models.</strong> <Link href="/learn/diffusion/knowing-the-time" style={link}>Guessing the noise</Link> means a number for each pixel. That&rsquo;s the same task.</li>
          <li><strong>Sound, weather, satellites.</strong> Wherever something of the same size goes in and out.</li>
        </ul>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>The enlarged map from below has 64 channels, the one from the left 32, both 16 by 16. What does the next convolution of 3 by 3 with 32 filters get as its input, and how many weights does it have (with offsets)?</>,
            options: ["64 channels, 18,464 weights", "96 channels, 27,680 weights", "32 channels, 9,248 weights"],
            answer: 1,
            explain: <>Laid side by side: 64 + 32 = 96. Then (9 &middot; 96 + 1) &middot; 32 = 27,680.</>,
          }]}
        />

        <Backlinks items={[{ label: "Residual networks", href: "/learn/convolutional-networks/residual" }, { label: "Making pictures bigger again", href: `${R}/bigger-again` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/bigger-again", label: "Making pictures bigger again" }} next={{ href: "/learn/seeing-more/mostly-background", label: "When almost everything is background" }} />
    </article>
  );
}
