import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { NoiseWalkLab } from "@/components/labs/NoiseWalkLab";

export const metadata = {
  title: "GANs for pictures — Manifold",
  description:
    "A generator that draws digits from random numbers, live in the browser, compared with a VAE and a plain bell curve: how many look real, how varied they are, whether they were copied. Plus the building blocks of large picture GANs and a script for a free graphics card.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.digits as unknown as Record<string, { clear: number; distance: number; kinds: number; [k: string]: number }>;
const ROWS: [string, string][] = [["real digits", "real digits"], ["standard", "GAN, usual loss"], ["moving earth", "GAN, moving earth"], ["VAE", "VAE"], ["bell curve in PCA", "a bell curve in PCA space"]];
const torchDc = `# For a free Colab notebook with a GPU, about 15 minutes. Fashion-MNIST: 60,000 small pictures of clothes.
import torch
from torch import nn
from torch.nn.utils import spectral_norm as tame
from torchvision import datasets, transforms, utils

place = "cuda"
data = datasets.FashionMNIST(".", download=True, transform=transforms.Compose([transforms.Resize(32), transforms.ToTensor(), transforms.Normalize(0.5, 0.5)]))
loader = torch.utils.data.DataLoader(data, batch_size=128, shuffle=True, drop_last=True, num_workers=2)

def up(a, b):   return [nn.ConvTranspose2d(a, b, 4, 2, 1), nn.BatchNorm2d(b), nn.ReLU()]          # twice as large
def down(a, b): return [tame(nn.Conv2d(a, b, 4, 2, 1)), nn.LeakyReLU(0.2)]                       # half as large

forger = nn.Sequential(nn.Unflatten(1, (64, 1, 1)), nn.ConvTranspose2d(64, 256, 4), nn.BatchNorm2d(256), nn.ReLU(),
                       *up(256, 128), *up(128, 64), nn.ConvTranspose2d(64, 1, 4, 2, 1), nn.Tanh()).to(place)
detective = nn.Sequential(*down(1, 64), *down(64, 128), *down(128, 256), nn.Flatten(), tame(nn.Linear(256 * 16, 1))).to(place)

fo = torch.optim.Adam(forger.parameters(), 2e-4, betas=(0.0, 0.99))
do = torch.optim.Adam(detective.parameters(), 2e-4, betas=(0.0, 0.99))
fixed, softplus = torch.randn(64, 64, device=place), nn.functional.softplus

for round_ in range(20):
    for real, _ in loader:
        real, z = real.to(place), torch.randn(128, 64, device=place)
        loss = softplus(-detective(real)).mean() + softplus(detective(forger(z).detach())).mean()
        do.zero_grad(); loss.backward(); do.step()
        loss = softplus(-detective(forger(z))).mean()                       # "please say real"
        fo.zero_grad(); loss.backward(); fo.step()
    utils.save_image(forger(fixed) * 0.5 + 0.5, f"round_{round_:02}.png")   # always the same dice: watch them grow`;

export default function PicturesPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>GANs for pictures</>}
        intro={<>Sixteen random numbers go in, a digit comes out. Change the numbers a little, and the digit changes a little. Somewhere between two numbers lies every digit that nobody has written yet.</>}
      />

      <div className="lesson">
        <h2>From points to digits</h2>
        <p>
          The step from a ring of points to pictures is small. The forger gets 16 random numbers and gives 64 pixels. The detective gets 64 pixels and gives a verdict. Everything else stays. This forger has only seen verdicts, never a real digit:
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Take the random numbers for one digit and those for another and walk slowly from one to the other. What happens to the picture?</>}
          options={["It jumps from one digit to the other at some point", "It changes gradually, and most of the steps in between look like digits, too", "In between there’s only noise"]}
          nudge="Locked in. Move the slider in the lab from A to B."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Walk from A to B and look at the row of small pictures. Then take other numbers. Do you find a pair where the digit tips over from one kind into another? How does the moment look when it tips?</>}
          insight={<>In the first walk, the picture stays a 3 for six of the nine steps, then tips into a 7. At the moment it tips, the classifier is only 54% sure, and on both sides it&rsquo;s certain. Over 40 walks, three in four of the pictures in between are recognised clearly, and the digit changes 1.5 times on average along the way, never more than 3 times. So it doesn&rsquo;t jump between stored digits. It slides, and somewhere in between it tips over.</>}
        >
          <NoiseWalkLab />
        </LabFrame>

        <h2>How good are they?</h2>
        <p>
          A separate classifier, trained on real digits, looks at 2,000 pictures of each kind. How many does it recognise clearly? How far away is the nearest real digit, compared with the distance that real digits have from each other? And how many kinds turn up?
        </p>
        <Facts
          head={["2,000 pictures each", "Recognised clearly", "Distance to the nearest real one", "Kinds that turn up"]}
          nums={[1, 2, 3]}
          rows={ROWS.map(([k, n]) => [n, share(Q[k].clear), Q[k].distance.toFixed(2), Q[k].kinds.toFixed(1)])}
        />
        <p>
          Moving earth comes out ahead: {share(Q["moving earth"].clear)} recognised clearly against {share(Q.standard.clear)} for the usual loss, and nearly all ten kinds turn up ({Q["moving earth"].kinds.toFixed(1)}). With the usual loss, only {Q.standard.kinds.toFixed(1)} kinds turn up, a first hint of the trouble from <Link href={`${R}/one-trick`} style={link}>Stuck on one trick</Link>. The VAE&rsquo;s pictures lie nearest to real ones ({Q.VAE.distance.toFixed(2)}), and still only {share(Q.VAE.clear)} are clear: a blurred picture lies close to many real digits without looking like any of them. And the classifier itself isn&rsquo;t perfect. Even of the real digits, it recognises only {share(Q["real digits"].clear)} clearly.
        </p>

        <h2>Has it only learned the pictures by heart?</h2>
        <p>
          That&rsquo;s a fair question. Look for the nearest training picture for each made-up one. If they&rsquo;re practically identical, you&rsquo;ve built a copier. And compare the distance to <em>training</em> pictures with the distance to real ones the forger never had anything to do with. If the training pictures are clearly nearer, it has remembered them. In our case, the ratio of the two is {Q["moving earth"]["nearer to training pictures"].toFixed(2)}, and 1.00 would be &ldquo;no difference&rdquo;. (There are twice as many training pictures, so slightly above 1 is to be expected.)
        </p>

        <h2>Large pictures</h2>
        <p>For photos, plain layers aren&rsquo;t enough. The forger then starts with a tiny picture, 4 by 4 pixels with many maps, and doubles its size again and again. The detective goes the other way.</p>
        <CodeBlock fromScratch={torchDc} />
        <Facts
          head={["Later ideas", "What they brought"]}
          rows={[
            ["first small pictures, then larger and larger ones", "a stable training up to 1,024 by 1,024 pixels"],
            ["StyleGAN: the random numbers set the style at every size", "faces that nobody can tell from photos, with separate dials for pose, hair and skin"],
            ["very large batches and models", "a thousand kinds of things instead of only faces"],
            ["bending pictures for the detective as well", "training with a few thousand pictures instead of 70,000"],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your forger has batch norm. At the end, you make a single picture, and it looks odd. In training, all looked fine. What&rsquo;s the reason?</>,
            options: ["A single picture has too little information", "Batch norm used the mean of 128 pictures in training. Switch to eval(), or make many at once", "The random numbers were bad"],
            answer: 1,
            explain: <>It&rsquo;s the old trap with <Link href="/learn/deep-learning-in-practice/the-loop" style={link}>train and eval</Link>. With a batch of one, the mean is the picture itself, and what makes it special gets subtracted.</>,
          }]}
        />

        <Backlinks items={[{ label: "The window slides", href: "/learn/convolutional-networks/the-window" }, { label: "A VAE, cell by cell", href: "/learn/autoencoders/cell-by-cell" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/a-gentle-detective", label: "Keeping the detective gentle" }} next={{ href: "/learn/gans/on-request", label: "Asking for something" }} />
    </article>
  );
}
