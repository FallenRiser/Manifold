import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Why that loss is right — Manifold",
  description:
    "From the ELBO to the simple loss: a diffusion model as a chain of small VAEs, the KL divergence of two bell curves with the same spread, and how a squared error between middles turns into a squared error between noises.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeWeight = `import numpy as np

beta = np.linspace(0.0001, 0.02, 1000)
alpha, left = 1 - beta, np.cumprod(1 - beta)

# The KL between two bell curves with the same spread is just the squared distance of their middles
def kl(m1, m2, s):
    z = np.linspace(-20, 20, 400_001); dz = z[1] - z[0]
    p, q = [np.exp(-(z - m) ** 2 / (2 * s * s)) / (s * np.sqrt(2 * np.pi)) for m in (m1, m2)]
    return (p * np.log((p + 1e-300) / (q + 1e-300))).sum() * dz
print(f"KL by adding up: {kl(1.0, 1.6, 0.8):.4f}   squared distance / 2 s^2: {0.6 ** 2 / (2 * 0.8 ** 2):.4f}")

# How much does the strict theory weigh each step, compared with step 500?
weight = beta ** 2 / (2 * beta * alpha * (1 - left))
for t in [2, 10, 100, 500, 1000]:
    print(f"step {t:4}: weight {weight[t - 1] / weight[499]:6.2f}")`;
const outWeight = `KL by adding up: 0.2812   squared distance / 2 s^2: 0.2812
step    2: weight  49.55
step   10: weight  13.39
step  100: weight   1.83
step  500: weight   1.00
step 1000: weight   1.85`;

export default function WhyThatLossPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Why that loss is right</>}
        intro={<>&ldquo;Guess the noise&rdquo; looks as if somebody had simply tried it and it worked. In truth, it&rsquo;s a bound that you know already, in a thousand floors.</>}
      />

      <div className="lesson">
        <h2>A house with a thousand floors</h2>
        <p>
          You know the <Link href="/learn/autoencoders/the-bound" style={link}>bound of the VAE</Link>. One hidden layer z, a network that guesses it, a network that draws. A diffusion model is the same with 1,000 hidden layers on top of each other: <M>{String.raw`x_1, x_2, \dots, x_T`}</M>. The way up (the ruin) is fixed. The way down is learned. So you can write the same bound down, and it falls apart into a sum:
        </p>
        <MathBlock>{String.raw`-\log p(x_0) \;\le\; \underbrace{\mathrm{KL}\big(q(x_T|x_0)\,\|\,p(x_T)\big)}_{\text{is the end pure noise?}} + \sum_{t=2}^{T}\underbrace{\mathrm{KL}\big(q(x_{t-1}|x_t,x_0)\,\|\,p_\theta(x_{t-1}|x_t)\big)}_{\text{one step back: ideal against learned}} \underbrace{-\log p_\theta(x_0|x_1)}_{\text{the last little step}}`}</MathBlock>
        <p>
          The first term has nothing to learn in it. The last one is tiny. The work is in the middle: for each step, the learned way back should resemble the ideal one, which you&rsquo;d take if you knew the clean picture.
        </p>

        <h2>Two bell curves with the same spread</h2>
        <p>
          Both ways back are bell curves (<Link href={`${R}/undoing-one-step`} style={link}>small steps!</Link>), and you give both the same spread. Then the KL divergence is very simple. Only the distance of their middles counts:
        </p>
        <MathBlock>{String.raw`\mathrm{KL}\big(\mathcal N(\mu_1,\sigma^2)\,\|\,\mathcal N(\mu_2,\sigma^2)\big) = \frac{(\mu_1-\mu_2)^2}{2\sigma^2}`}</MathBlock>
        <p>So a KL divergence becomes a squared error. That&rsquo;s the moment when the theory gets simple.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The ideal middle and the learned middle are both computed from what you see, <M>{"x_t"}</M>, and from the noise. What&rsquo;s left of their difference?</>}
          options={["The difference of the two noises, times a number that depends only on t", "The difference of the two pictures at step t", "Nothing"]}
          nudge="Locked in. The derivation is right below."
        />

        <Proof color={VIOLET} title="from middles to noises">
          <p>Solve the jump for the clean picture, <M>{String.raw`x_0 = \frac{1}{\sqrt{\bar\alpha_t}}\big(x_t - \sqrt{1-\bar\alpha_t}\,\varepsilon\big)`}</M>, and put it into the ideal middle. After sorting, this is left:</p>
          <MathBlock>{String.raw`\tilde\mu_t = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon\right)`}</MathBlock>
          <p>Now give the learned middle the same form, only with the guessed noise in place of the true one:</p>
          <MathBlock>{String.raw`\mu_\theta = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon_\theta(x_t,t)\right)`}</MathBlock>
          <p>Subtract the two. <M>{"x_t"}</M> drops out:</p>
          <MathBlock>{String.raw`\frac{\|\tilde\mu_t - \mu_\theta\|^2}{2\sigma_t^2} = \underbrace{\frac{\beta_t^2}{2\sigma_t^2\,\alpha_t(1-\bar\alpha_t)}}_{\text{weight } w_t}\;\|\varepsilon - \varepsilon_\theta(x_t,t)\|^2`}</MathBlock>
        </Proof>

        <p>So &ldquo;guess the noise&rdquo; <em>is</em> the bound, term by term, with a weight in front of each time. And then comes the famous last step: people <strong>leave the weight out</strong>.</p>

        <h2>What&rsquo;s lost without the weight?</h2>
        <CodeBlock setup={""} fromScratch={codeWeight} />
        <CodeOutput>{outWeight}</CodeOutput>
        <p>
          The strict theory would weigh the very first steps far more than the middle ones. At those steps, there&rsquo;s hardly any noise in the picture, and it&rsquo;s about the last grain of dust. For the <em>likelihood</em>, that&rsquo;s decisive, because it takes every pixel seriously. For your eyes, it isn&rsquo;t. Without the weight, the network concentrates on medium noise, where shapes are decided.
        </p>
        <Facts
          head={["Loss", "Good for"]}
          rows={[["with the strict weights", "saying how likely a picture is, compressing"], ["without weights (the usual one)", "beautiful pictures"], ["other weights, more in the middle", "even more beautiful pictures, today’s choice for large models"]]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A VAE has to learn an encoder, and it can <Link href="/learn/autoencoders/two-failures" style={link}>fall asleep</Link>. Can the same thing happen to a diffusion model?</>,
            options: ["Yes, just the same", "No, its way up is fixed and keeps the information for many steps. There’s nothing that could fall asleep", "Only with large pictures"],
            answer: 1,
            explain: <>The hidden layers are ruined pictures, whether the network likes it or not. That&rsquo;s one reason why the training is so calm.</>,
          }]}
        />

        <Backlinks items={[{ label: "The bound you can climb", href: "/learn/autoencoders/the-bound" }, { label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/one-step-by-hand", label: "One step by hand" }} next={{ href: "/learn/diffusion/from-noise", label: "From noise to a picture" }} />
    </article>
  );
}
