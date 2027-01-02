import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Training on small pictures — Manifold",
  description:
    "A complete diffusion model for 32 by 32 pictures in PyTorch, about 90 lines, for a free Colab card: U-Net with time, the averaged copy of the weights, sampling in 50 steps. What to expect after how many rounds, and which mistakes are typical.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.four as unknown as Record<string, Record<string, number>>;
const torchWhole = `# For a free Colab notebook with a GPU, 20 to 30 minutes. Fashion-MNIST: 60,000 small pictures of clothes.
import copy, math, torch
from torch import nn
from torch.nn import functional as F
from torchvision import datasets, transforms, utils

place, T = "cuda", 1000
data = datasets.FashionMNIST(".", download=True, transform=transforms.Compose([transforms.Resize(32), transforms.ToTensor(), transforms.Normalize(0.5, 0.5)]))
loader = torch.utils.data.DataLoader(data, batch_size=128, shuffle=True, drop_last=True, num_workers=2)
t = torch.arange(T + 1) / T
left = (torch.cos((t + 0.008) / 1.008 * math.pi / 2) ** 2 / math.cos(0.008 / 1.008 * math.pi / 2) ** 2).clamp(1e-4, 1).to(place)

def clock(t, dim=128):
    f = torch.exp(torch.linspace(0, math.log(1000), dim // 2, device=t.device))
    a = t[:, None] / T * f
    return torch.cat([a.sin(), a.cos()], dim=1)

class Block(nn.Module):
    def __init__(self, a, b):
        super().__init__()
        self.n1, self.c1 = nn.GroupNorm(8, a), nn.Conv2d(a, b, 3, padding=1)
        self.n2, self.c2 = nn.GroupNorm(8, b), nn.Conv2d(b, b, 3, padding=1)
        self.time, self.skip = nn.Linear(256, 2 * b), nn.Conv2d(a, b, 1) if a != b else nn.Identity()
    def forward(self, x, c):
        volume, shift = self.time(c)[:, :, None, None].chunk(2, dim=1)
        h = self.n2(self.c1(F.silu(self.n1(x)))) * (1 + volume) + shift
        return self.skip(x) + self.c2(F.silu(h))

class UNet(nn.Module):
    def __init__(self, w=64, labels=11):
        super().__init__()
        self.time = nn.Sequential(nn.Linear(128, 256), nn.SiLU(), nn.Linear(256, 256))
        self.label = nn.Embedding(labels, 256)                              # label 10 means: no order
        self.first = nn.Conv2d(1, w, 3, padding=1)
        self.d1, self.d2, self.d3 = Block(w, w), Block(w, 2 * w), Block(2 * w, 4 * w)       # 32, 16, 8 pixels
        self.look = nn.MultiheadAttention(4 * w, 4, batch_first=True)
        self.mid = Block(4 * w, 4 * w)
        self.u3, self.u2, self.u1 = Block(8 * w, 2 * w), Block(4 * w, w), Block(2 * w, w)
        self.last = nn.Sequential(nn.GroupNorm(8, w), nn.SiLU(), nn.Conv2d(w, 1, 3, padding=1))
    def forward(self, x, t, y):
        c = self.time(clock(t)) + self.label(y)
        a = self.d1(self.first(x), c)                                       # the way down
        b = self.d2(F.avg_pool2d(a, 2), c)
        d = self.d3(F.avg_pool2d(b, 2), c)
        z = d.flatten(2).transpose(1, 2)
        d2 = self.mid(d + self.look(z, z, z)[0].transpose(1, 2).view_as(d), c)
        up = lambda h: F.interpolate(h, scale_factor=2)
        h = self.u3(torch.cat([d2, d], 1), c)                               # the way up, with shortcuts from the left
        h = self.u2(torch.cat([up(h), b], 1), c)
        h = self.u1(torch.cat([up(h), a], 1), c)
        return self.last(h)

net = UNet().to(place)
slow = copy.deepcopy(net)                                                   # a calm, averaged copy: this one draws
optimiser = torch.optim.AdamW(net.parameters(), 3e-4)

@torch.no_grad()
def draw(net, y, steps=50, push=2.0):
    x = torch.randn(len(y), 1, 32, 32, device=place)
    stops = torch.linspace(T, 0, steps + 1).round().long()
    for now, then in zip(stops, stops[1:]):
        t, A, B = now.expand(len(y)).to(place), left[now], left[then]
        e, free = net(x, t, y), net(x, t, torch.full_like(y, 10))
        e = e + push * (e - free)                                           # push towards the order
        clean = ((x - (1 - A).sqrt() * e) / A.sqrt()).clamp(-1, 1)
        e = (x - A.sqrt() * clean) / (1 - A).sqrt()
        x = B.sqrt() * clean + (1 - B).sqrt() * e
    return x

for round_ in range(20):
    for x, y in loader:
        x, y = x.to(place), y.to(place)
        y = torch.where(torch.rand(len(y), device=place) < 0.1, 10, y)      # one in ten without an order
        t = torch.randint(1, T + 1, (len(x),), device=place)
        e, a = torch.randn_like(x), left[t].view(-1, 1, 1, 1)
        loss = F.mse_loss(net(a.sqrt() * x + (1 - a).sqrt() * e, t, y), e)
        optimiser.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(net.parameters(), 1.0); optimiser.step()
        with torch.no_grad():
            for p, q in zip(slow.parameters(), net.parameters()): p.lerp_(q, 0.001 if round_ else 0.01)
    print(round_, round(loss.item(), 4))
    utils.save_image(draw(slow, torch.arange(10, device=place).repeat(8)) * 0.5 + 0.5, f"round_{round_:02}.png", nrow=10)`;

export default function SmallPicturesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Training on small pictures</>}
        intro={<>Now for the real thing: 60,000 pictures of clothes, a small U-Net, and an evening with a free graphics card. The complete script fits on one page.</>}
      />

      <div className="lesson">
        <Callout color={VIOLET} title="This one isn&rsquo;t for your own processor">
          <p style={{ marginBottom: 0 }}>The script needs a graphics card. A free Colab notebook is enough. On an ordinary processor, it would run for more than a day. Everything else in this track was measured on a processor, with the little 8 by 8 digits.</p>
        </Callout>

        <h2>What you know already</h2>
        <p>
          Each part of the script has had a page of its own: the <Link href={`${R}/any-step`} style={link}>jump</Link>, the <Link href={`${R}/guess-the-noise`} style={link}>loss</Link>, the <Link href={`${R}/knowing-the-time`} style={link}>clock</Link>, the <Link href={`${R}/fewer-steps`} style={link}>path in 50 steps</Link>. New is only the size. Read it once from top to bottom before you start it.
        </p>
        <CodeBlock fromScratch={torchWhole} />

        <h2>The detail that everybody forgets</h2>
        <p>
          There&rsquo;s a second network in it, <code>slow</code>. It never gets trained. After each step, it moves a thousandth of the way towards the first one. So it&rsquo;s a <strong>mean over the last thousands of steps</strong>. The weights of the first one jitter about, because each batch has other times and other noise. The mean doesn&rsquo;t. All pictures are drawn with the calm copy.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>After the first round, the loss is about 0.05, after the twentieth about 0.03. Can you stop after round 2, when it hardly falls any more?</>}
          options={["Yes, the rest is a waste of electricity", "No, the pictures still get clearly better, although the loss hardly shows it", "Yes, but only with a larger learning rate"]}
          nudge="Locked in. The section below tells you what to watch."
        />

        <h2>What to watch</h2>
        <Facts
          head={["Look at", "What it should do", "If not"]}
          rows={[
            ["the loss", "fall fast at first, then creep", "not under 0.1: check that pictures run from −1 to 1"],
            ["the saved pictures", "blobs after a round, outlines after three, folds and patterns after ten", "only noise: is the time passed in the same way when training and drawing?"],
            ["brightness", "black background", "grey all over: at the last step, something of the picture is left"],
            ["variety", "ten different shirts in the column of shirts", "all the same: push less towards the order"],
          ]}
        />
        <p>So the loss tells you whether something is broken. Whether it&rsquo;s <em>good</em>, only pictures and a score can tell you.</p>

        <h2>What it costs, compared with the others</h2>
        <p>
          On the small digits, diffusion drew the most clearly recognised digits of four methods, {share(Q["diffusion, 50 steps"].clear)} against {share(Q.GAN.clear)} for a GAN. But drawing 1,000 pictures took {Math.round(Q["diffusion, 50 steps"]["1,000 pictures, ms"])} ms, about {Math.round(Q["diffusion, 50 steps"]["1,000 pictures, ms"] / Q.GAN["1,000 pictures, ms"] / 10) * 10} times as long as with the GAN. Training, on the other hand, was about four times shorter. The whole comparison is in <Link href={`${R}/four-generators`} style={link}>Four generators, one test</Link>.
        </p>

        <h2>Going further</h2>
        <ul>
          <li><strong>In colour:</strong> CIFAR-10 has 50,000 small photos. Change 1 channel into 3, double the width, and reckon with a night instead of half an hour.</li>
          <li><strong>Your own pictures:</strong> a few hundred aren&rsquo;t enough to start from nothing. Take a finished model and adapt it, as with <Link href="/learn/large-language-models/few-weights" style={link}>language models</Link>.</li>
          <li><strong>Larger:</strong> from 64 pixels on, work in <Link href={`${R}/a-small-space`} style={link}>a small space</Link>.</li>
        </ul>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your pictures are pure noise, although the loss looks healthy. During training, you drew t from 1 to 1,000. When drawing, your loop hands over t/1000. What happened?</>,
            options: ["The network is too small", "When drawing, the network is told a time near 0 at every step, so it thinks that the pictures are nearly clean", "The noise has the wrong size"],
            answer: 1,
            explain: <>It&rsquo;s the <Link href={`${R}/knowing-the-time`} style={link}>lie about the time</Link>. No error message, only bad pictures. So write one function that does the passing in, and use it in both places.</>,
          }]}
        />

        <Backlinks items={[{ label: "The training loop", href: "/learn/deep-learning-in-practice" }, { label: "GANs for pictures", href: "/learn/gans/pictures" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/knowing-the-time", label: "A network that knows the time" }} next={{ href: "/learn/diffusion/guidance", label: "Pushing towards a label" }} />
    </article>
  );
}
