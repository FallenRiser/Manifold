import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "A VAE, cell by cell — Manifold",
  description:
    "Building a variational autoencoder from scratch: the encoder with two outputs, the logarithm of the variance, the loss with both parts, the training and drawing new digits. Runs in the browser. Then the same in PyTorch, and the five usual mistakes.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeBuild = `rng = np.random.default_rng(0)
def layer(a, b, size=1.0):
    return Tensor(rng.normal(size=(a, b)) * size * np.sqrt(1 / a)), Tensor(np.zeros(b))

K = 2                                                        # two hidden numbers, so that we can draw a map
(E1, e1), (E2, e2) = layer(64, 64), layer(64, 2 * K, 0.1)    # encoder: K middles and K log-variances
(D1, d1), (D2, d2) = layer(K, 64), layer(64, 64)             # decoder
parts = [E1, e1, E2, e2, D1, d1, D2, d2]

middle_of = Tensor(np.eye(2 * K)[:, :K]); logvar_of = Tensor(np.eye(2 * K)[:, K:])        # cut the 2K numbers in two

def encode(x):
    h = tanh(x @ E1 + e1) @ E2 + e2
    return h @ middle_of, h @ logvar_of

def decode(z):
    return tanh(z @ D1 + d1) @ D2 + d2

x = Tensor(train_x[:3].reshape(3, 64))
m, logvar = encode(x)
print("middles:", m.value.shape, " log-variances:", logvar.value.shape, " picture:", decode(m).value.shape)`;
const outBuild = `middles: (3, 2)  log-variances: (3, 2)  picture: (3, 64)`;
const codeFit = `rng = np.random.default_rng(0)
def layer(a, b, size=1.0):
    return Tensor(rng.normal(size=(a, b)) * size * np.sqrt(1 / a)), Tensor(np.zeros(b))
K = 2
(E1, e1), (E2, e2), (D1, d1), (D2, d2) = layer(64, 64), layer(64, 2 * K, 0.1), layer(K, 64), layer(64, 64)
parts = [E1, e1, E2, e2, D1, d1, D2, d2]
middle_of, logvar_of = Tensor(np.eye(2 * K)[:, :K]), Tensor(np.eye(2 * K)[:, K:])

pixels, optimiser, spread = train_x.reshape(-1, 64), Adam(parts, step_size=0.004), 0.2
for step in range(2001):
    x = pixels[rng.integers(0, 1200, 64)]
    h = tanh(Tensor(x) @ E1 + e1) @ E2 + e2
    m, logvar = h @ middle_of, h @ logvar_of
    z = m + exp(logvar * 0.5) * rng.normal(size=(64, K))                     # dice on the side
    wrong = tanh(z @ D1 + d1) @ D2 + d2 + (-x)
    rebuild = (wrong * wrong).sum() * (1 / (2 * spread ** 2 * 64))           # first part of the bound
    tidy = (m * m + exp(logvar) + (-1.0) + logvar * (-1.0)).sum() * (0.5 / 64)     # the KL, by formula
    (rebuild + tidy).backward()
    optimiser.step()
    if step % 500 == 0:
        print(f"step {step:4}: rebuilding {float(rebuild.value):6.1f}, tidiness {float(tidy.value):4.1f}, together {float(rebuild.value + tidy.value):6.1f}")

z = rng.normal(size=(4, K))                                                  # new digits: only dice and the drawer
new = (np.tanh(z @ D1.value + d1.value) @ D2.value + d2.value).reshape(4, 8, 8)
for row in range(8):
    print("   ".join("".join(" .:oO@"[int(np.clip(v, 0, 0.99) * 6)] * 2 for v in digit[row]) for digit in new))`;
const outFit = `step    0: rebuilding  469.1, tidiness  0.0, together  469.1
step  500: rebuilding   39.9, tidiness  4.0, together   43.9
step 1000: rebuilding   32.5, tidiness  4.0, together   36.6
step 1500: rebuilding   29.6, tidiness  4.3, together   33.9
step 2000: rebuilding   29.9, tidiness  4.5, together   34.4
      OOoo             ::OOOO::             ::OOoo..           ::OOOO..  
    oo@@::             @@ooooOO           ..@@OO::..         ::ooOOOO::  
    @@::             ..@@....OO..         OOOO::::..         OOoo::oo..  
    @@......         ..OOoo::OO..       ..@@oo::OO..       ..@@OOOO@@..  
  ..@@oooooo..       ..::    oo::       ..OO..::OO..         ::::ooOO..  
  ..@@::..OOoo         ::    oo::       ..oo..::@@               ooOO    
    @@OO::OOoo         OO..::OO..         ::oo@@@@             ..OOOO    
      OO@@OO..         ::OO@@oo             ::OO::             ::OO::    `;
const torchVae = `import torch
from torch import nn

class VAE(nn.Module):
    def __init__(self, k=8):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 2 * k))
        self.decoder = nn.Sequential(nn.Linear(k, 128), nn.ReLU(), nn.Linear(128, 64), nn.Sigmoid())

    def forward(self, x):
        middle, logvar = self.encoder(x).chunk(2, dim=1)
        z = middle + torch.exp(0.5 * logvar) * torch.randn_like(middle)
        return self.decoder(z), middle, logvar

def loss(x, again, middle, logvar, spread=0.15):
    rebuild = ((again - x) ** 2).sum(dim=1) / (2 * spread ** 2)
    tidy = 0.5 * (middle ** 2 + logvar.exp() - 1 - logvar).sum(dim=1)
    return (rebuild + tidy).mean()

new_digits = model.decoder(torch.randn(16, 8))`;

export default function CellByCellPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>A VAE, cell by cell</>}
        intro={<>All the parts are on the table: a squeezer, a drawer, dice on the side and a price for untidiness. Now screw them together, in forty lines, and let it make digits.</>}
      />

      <div className="lesson">
        <h2>1. An encoder with two answers</h2>
        <p>
          The encoder doesn&rsquo;t give a point but a small bell curve for each hidden number: a middle and a spread. So its last layer has 2K outputs. For the spread, it gives the <strong>logarithm of the variance</strong>. Why so complicated? A variance must be positive, and a layer gives any number. e to the power of any number is always positive. And <M>{String.raw`\ln\sigma^2`}</M> is needed in the formula anyway.
        </p>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeBuild} />
        <CodeOutput>{outBuild}</CodeOutput>

        <h2>2. The loss</h2>
        <p>Turn the bound round, so that it becomes a loss that should get small. If the noise on the pixels has the spread s, the first part is simply the squared error, divided by 2s&sup2;:</p>
        <MathBlock>{String.raw`L = \underbrace{\frac{1}{2s^2}\,\|x - \hat x\|^2}_{\text{rebuild well}} + \underbrace{\tfrac12\sum_j\left(\mu_j^2 + \sigma_j^2 - 1 - \ln\sigma_j^2\right)}_{\text{keep the map tidy}}`}</MathBlock>
        <p>The two pull in opposite directions. The first one would like narrow clouds far apart, so that no two digits get mixed up. The second one would like all clouds to lie on top of each other at 0. What comes out is a compromise: clouds side by side that just touch.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>During training, the first part falls quickly. What will the second one do, the price for tidiness?</>}
          options={["Fall as well", "Rise from nearly 0 at first, because the codes have to say something", "Stay at 0"]}
          nudge="Locked in. The output of the next cell shows both."
        />

        <h2>3. Train, then draw new digits</h2>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeFit} />
        <CodeOutput>{outFit}</CodeOutput>
        <p>
          The price for tidiness goes <em>up</em>. At the beginning, the encoder says the same about every picture, and that costs nothing. As soon as it&rsquo;s worthwhile to tell pictures apart, it pays the price. At the end, four digits that nobody ever wrote. For the last lines, the encoder isn&rsquo;t needed any more: throw dice, let the drawer draw.
        </p>

        <h2>The same in PyTorch</h2>
        <CodeBlock fromScratch={torchVae} />

        <h2>Five usual mistakes</h2>
        <Facts
          head={["Mistake", "What happens"]}
          rows={[
            ["the squared error as a mean over the pixels, the KL as a sum", "the KL is 64 times too strong, and the codes say nothing. The most frequent mistake of all"],
            ["the encoder gives the variance instead of its logarithm", "negative variances, nan"],
            ["z = μ + variance · ε", "the clouds have the wrong size. It’s the spread that stretches the dice, so the root"],
            ["new pictures from the encoder’s spread instead of from spread 1", "all new ones look alike"],
            ["dice also when rebuilding in use", "every rebuilt picture trembles. Take μ"],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>The encoder says ln σ² = −4 for one hidden number and ln σ² = 0 for another, both with μ = 0. Which of the two does the encoder use?</>,
            options: ["The second one, its spread is larger", "The first one: a small spread means that it says something exact about this picture", "Neither"],
            answer: 1,
            explain: <>&sigma; = e<sup>&minus;2</sup> = 0.14 is a narrow cloud, and that costs something. With &sigma; = 1 and &mu; = 0, the cloud is the whole bell curve and says nothing about the picture. Such a hidden number is asleep.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small engine", href: "/learn/recurrent-networks/a-small-engine" }, { label: "Moving the randomness aside", href: `${R}/moving-the-dice` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/moving-the-dice", label: "Moving the randomness aside" }} next={{ href: "/learn/autoencoders/why-blurry", label: "Why it's blurry" }} />
    </article>
  );
}
