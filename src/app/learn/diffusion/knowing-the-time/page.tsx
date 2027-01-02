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
import { WrongClockLab } from "@/components/labs/WrongClockLab";

export const metadata = {
  title: "A network that knows the time — Manifold",
  description:
    "How a diffusion network gets the step number: as a set of waves, passed into every layer as a scale and a shift. What happens when you lie to it, plus the U-Net and the transformer that do the work in large models.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeClock = `import numpy as np

T = 1000
def clock(t, waves=4):
    speed = np.exp(np.linspace(0, np.log(200), waves))       # from one slow wave to a fast one
    a = t / T * speed
    return np.concatenate([np.sin(a), np.cos(a)])

for t in [10, 11, 500, 990]:
    print(f"step {t:3}:", clock(t).round(2))
far = lambda a, b: np.linalg.norm(clock(a) - clock(b))
print(f"\\ndistance from 500 to 501: {far(500, 501):.2f},  to 520: {far(500, 520):.2f},  to 900: {far(500, 900):.2f}")

# How the time gets into a layer: it sets a volume and a shift for each channel
rng = np.random.default_rng(0)
W = rng.normal(size=(8, 6)) * 0.3                           # from 8 clock numbers to 3 volumes and 3 shifts
picture = rng.normal(size=(3, 4)).round(1)                  # 3 channels, 4 pixels
for t in [10, 990]:
    volume, shift = np.split(clock(t) @ W, 2)
    print(f"step {t}: volumes {(1 + volume).round(2)}, first channel becomes {((1 + volume[0]) * picture[0] + shift[0]).round(2)}")`;
const outClock = `step  10: [ 0.01  0.06  0.34  0.91  1.    1.    0.94 -0.42]
step  11: [ 0.01  0.06  0.37  0.81  1.    1.    0.93 -0.59]
step 500: [ 0.48  0.22 -0.98 -0.51  0.88 -0.98 -0.18  0.86]
step 990: [ 0.84 -0.47  0.64 -0.08  0.55  0.88 -0.76 -1.  ]

distance from 500 to 501: 0.20,  to 520: 1.94,  to 900: 2.62
step 10: volumes [0.52 1.11 0.75], first channel becomes [1.56 1.3  0.83 0.  ]
step 990: volumes [0.02 0.52 0.6 ], first channel becomes [-0.2  -0.2  -0.22 -0.25]`;
const torchTime = `class Block(nn.Module):
    def __init__(self, ch, time_dim):
        super().__init__()
        self.norm1, self.conv1 = nn.GroupNorm(8, ch), nn.Conv2d(ch, ch, 3, padding=1)
        self.norm2, self.conv2 = nn.GroupNorm(8, ch), nn.Conv2d(ch, ch, 3, padding=1)
        self.time = nn.Linear(time_dim, 2 * ch)                              # a volume and a shift for each channel

    def forward(self, x, clock):
        volume, shift = self.time(clock)[:, :, None, None].chunk(2, dim=1)
        h = self.conv1(F.silu(self.norm1(x)))
        h = self.norm2(h) * (1 + volume) + shift                             # here the time comes in
        return x + self.conv2(F.silu(h))                                     # and a shortcut around it all`;

export default function KnowingTheTimePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>A network that knows the time</>}
        intro={<>At the start of the way back, it should make up the rough shape. At the end, only dust off. One network for both. So somebody has to tell it what time it is.</>}
      />

      <div className="lesson">
        <h2>The same picture, two tasks</h2>
        <p>
          You see a grey, grainy picture. Is it a clean photo of a gravel path, or a cat under a lot of noise? Without knowing the time, that can&rsquo;t be decided. So the network gets t as a second input.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The picture has only a little noise, but you tell the network that it&rsquo;s very noisy. What does it do?</>}
          options={["It notices the mistake and ignores you", "It takes away too much, and parts of the digit go as well", "It takes away too little"]}
          nudge="Locked in. The lab lets you lie to it."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Set &ldquo;how far it really is&rdquo; to 50. Then push only the second slider up and down. When does the digit get eaten? When does the dirt stay? How large may the lie be before you see it?</>}
          insight={<>A small lie hardly matters. At step 50, telling it anything from 30 to 70 leaves the cleaned picture almost as good as the truth. Over 20 digits, its mistake goes from 0.22 to at most 0.24. Tell it far more noise, 150 or 190, and something unexpected happens. The strokes stay, but specks appear around the digit, and the mistake triples. It isn&rsquo;t eating the digit. It divides by a share of picture that&rsquo;s far too small, so every small error in its guess gets blown up. Tell it far less, and it takes too little away, so a light grain stays.</>}
        >
          <WrongClockLab />
        </LabFrame>

        <h2>How do you tell a network the time?</h2>
        <p>
          As a single number, t would be a poor input. Step 500 and step 501 should be nearly the same to it, 10 and 990 very different, and at small t, even small differences matter. So you use the trick with the <Link href="/learn/attention-and-transformers/waves" style={link}>waves</Link> from the transformers: slow waves say roughly how late it is, fast ones the exact time, like the hands of a clock.
        </p>
        <CodeBlock setup={""} fromScratch={codeClock} />
        <CodeOutput>{outClock}</CodeOutput>
        <p>
          And it doesn&rsquo;t go in only at the front. In <strong>every layer</strong>, the time sets a volume and a shift for each channel. That way, a filter for fine details can be turned off early on and turned up at the end. It&rsquo;s one network with two hundred settings.
        </p>
        <CodeBlock fromScratch={torchTime} />

        <h2>What the network looks like inside</h2>
        <p>
          In goes a picture, and out comes one of the same size, the guess of the noise. For that, there are two designs today:
        </p>
        <Facts
          head={["", "U-Net", "Diffusion transformer (DiT)"]}
          rows={[
            ["idea", "make it smaller, understand the rough shape, make it larger again. Shortcuts carry the fine details across", "cut the picture into tiles, treat them like words"],
            ["layers", "convolutions, some attention", "only attention and small networks"],
            ["the time gets in as", "volume and shift per channel", "volume and shift per layer"],
            ["good at", "little data, small pictures", "very large models, and lots of data"],
          ]}
        />
        <p>
          The first famous picture generators used U-Nets. By now, most large ones use transformers, for the same reason as in language: they get steadily better with size. More on the U-Net in the track <em>Seeing more than a label</em>.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Why not simply train a separate network for each of the 1,000 steps?</>,
            options: ["That would be exactly the same", "Neighbouring steps need almost the same skill. One network learns from all of them and needs a thousandth of the memory", "Because the steps come in the wrong order"],
            answer: 1,
            explain: <>In between, there&rsquo;s a compromise that&rsquo;s really used: two or three experts, one for the rough part and one for the fine part.</>,
          }]}
        />

        <Backlinks items={[{ label: "Volume and shift: normalising", href: "/learn/initialisation-and-normalisation" }, { label: "The shortcut", href: "/learn/convolutional-networks/residual" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/arrows", label: "Arrows towards the data" }} next={{ href: "/learn/diffusion/small-pictures", label: "Training on small pictures" }} />
    </article>
  );
}
