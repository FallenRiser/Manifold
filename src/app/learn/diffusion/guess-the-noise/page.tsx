import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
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
import { GuessNoiseLab } from "@/components/labs/GuessNoiseLab";

export const metadata = {
  title: "The loss: guess the noise — Manifold",
  description:
    "The training of a diffusion model in five lines: draw a picture, a time and a noise, mix them, and let the network guess the noise. Watch it live on digits, compare three equivalent targets, and see which steps are hard.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.targets as unknown as Record<string, { clear: number; far: number; distance: number }>;
const torchLoop = `left = torch.cumprod(1 - torch.linspace(1e-4, 0.02, 1000), dim=0)          # share of the picture that's left

for x, _ in loader:                                                         # clean pictures, from -1 to 1
    t = torch.randint(0, 1000, (len(x),))                                   # 1. a random time for each picture
    noise = torch.randn_like(x)                                             # 2. fresh noise
    a = left[t].view(-1, 1, 1, 1)
    ruined = a.sqrt() * x + (1 - a).sqrt() * noise                          # 3. jump to step t
    loss = ((model(ruined, t) - noise) ** 2).mean()                         # 4. which noise was it?
    optimiser.zero_grad(); loss.backward(); optimiser.step()                # 5. a step`;
const codeSame = `import numpy as np

rng = np.random.default_rng(0)
picture, noise = rng.normal(size=5).round(2), rng.normal(size=5).round(2)
a = 0.36                                                   # share of the picture that's left
seen = np.sqrt(a) * picture + np.sqrt(1 - a) * noise
print("seen:   ", seen.round(2))

guess_noise = noise + np.array([0.1, 0, 0, 0, 0])          # a guess that is 0.1 off at the first pixel
guess_picture = (seen - np.sqrt(1 - a) * guess_noise) / np.sqrt(a)
print("picture:", picture, "  worked out from the guess:", guess_picture.round(2))

print("the same mistake of 0.1 in the noise, as a mistake in the picture:")
for left in [0.99, 0.5, 0.01]:
    print(f"   {left:4} of the picture left: {0.1 * np.sqrt(1 - left) / np.sqrt(left):.2f}")`;
const outSame = `seen:    [ 0.37  0.96  1.14 -0.5  -1.34]
picture: [ 0.13 -0.13  0.64  0.1  -0.54]   worked out from the guess: [-0.   -0.13  0.64  0.1  -0.54]
the same mistake of 0.1 in the noise, as a mistake in the picture:
   0.99 of the picture left: 0.01
    0.5 of the picture left: 0.10
   0.01 of the picture left: 0.99`;

export default function GuessTheNoisePage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>The loss: guess the noise</>}
        intro={<>Behind twenty pages of theory, there&rsquo;s a loss that fits on a beer mat. Mix noise into a picture. Show the mixture to the network. Ask: what was the noise?</>}
      />

      <div className="lesson">
        <h2>Five lines</h2>
        <p>
          The network sees the ruined picture <M>{"x_t"}</M> and the time t. It&rsquo;s supposed to say which noise &epsilon; was mixed in. You know the answer, because you mixed it yourself. So the loss is simply
        </p>
        <MathBlock>{String.raw`L = \mathbb E_{x_0,\,t,\,\varepsilon}\Big[\big\|\,\varepsilon - \varepsilon_\theta\big(\underbrace{\sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\varepsilon}_{x_t},\; t\big)\big\|^2\Big]`}</MathBlock>
        <CodeBlock fromScratch={torchLoop} />
        <p>That&rsquo;s the complete training of a diffusion model. A squared error, random times, and the <Link href={`${R}/any-step`} style={link}>jump</Link>. No second network, no game. You can leave it running overnight.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>When is guessing the noise <em>easiest</em>, so when is the squared error smallest?</>}
          options={["With hardly any noise, because the picture is nearly clean", "With very much noise", "In the middle"]}
          nudge="Locked in. Move the step in the lab and watch the loss."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Compare the two coloured pictures, true noise and guessed noise, at step 20, at 80 and at 180. Where are they most alike? Then look at &ldquo;minus the guess&rdquo;: where is that picture best? Is it at the same step?</>}
          insight={<>The loss is smallest where there&rsquo;s most noise, because then the noise is practically what it sees. With little noise, it&rsquo;s a hard task: find a few crumbs of noise hidden behind strokes. But the <em>picture</em> that&rsquo;s left is good with little noise and a vague dream with much. So a small loss doesn&rsquo;t mean a good picture. The two run in opposite directions.</>}
        >
          <GuessNoiseLab />
        </LabFrame>

        <h2>Noise, picture, or something in between</h2>
        <p>
          What it sees is a mixture of picture and noise, in known shares. So whoever knows one of the two can work out the other. You may ask for any of them. But a mistake in the one isn&rsquo;t equally large in the other:
        </p>
        <CodeBlock setup={""} fromScratch={codeSame} />
        <CodeOutput>{outSame}</CodeOutput>
        <p>With 1% of the picture left, a tiny mistake in the noise becomes a huge one in the picture. So there&rsquo;s a third choice, a mixture of the two that&rsquo;s well behaved everywhere. It&rsquo;s usually called <em>v</em>:</p>
        <MathBlock>{String.raw`v = \sqrt{\bar\alpha_t}\;\varepsilon - \sqrt{1-\bar\alpha_t}\;x_0`}</MathBlock>
        <Facts
          head={["The network guesses", "Clearly recognised digits", "Distance to real ones"]}
          nums={[1, 2]}
          rows={([["noise, cosine", "the noise"], ["picture, cosine", "the picture"], ["mixture, cosine", "the mixture v"]] as const).map(([k, n]) => [n, share(Q[k].clear), Q[k].far.toFixed(2)])}
        />
        <p>
          Guessing the picture wins on both measures: {share(Q["picture, cosine"].clear, 1)} clearly recognised, and a distance of {Q["picture, cosine"].far.toFixed(2)} against {Q["noise, cosine"].far.toFixed(2)} for guessing the noise. The mixture lies in between. But look at one more number before you switch. For each new digit, find the nearest <em>training</em> digit. With the picture as target, that one is nearer than it is for new real digits: {Q["picture, cosine"].distance.toFixed(2)} of the usual distance. With the noise as target, it&rsquo;s {Q["noise, cosine"].distance.toFixed(2)}. That&rsquo;s a warning sign of copying. With only 1,200 small digits to learn from, a network that guesses the picture directly may have learned some of them by heart. Large models, with millions of pictures, mostly guess the noise or v.
        </p>

        <h2>All times counted equally</h2>
        <p>
          t is drawn evenly, and each time counts the same. The strict theory would weigh them differently and give much more weight to the steps with little noise. That was tried, and the pictures got worse. With little noise, it&rsquo;s about details that nobody sees. With a medium amount, it&rsquo;s decided <em>what</em> can be seen. So leaving out the weights isn&rsquo;t laziness, it&rsquo;s a choice in favour of the eye. <Link href={`${R}/why-that-loss`} style={link}>Why that loss is right</Link> has the details.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your diffusion model&rsquo;s loss has been at 0.031 for days, and it doesn&rsquo;t fall any more. The pictures still get better. How can that be?</>,
            options: ["The loss is worked out wrongly", "Part of the noise can never be guessed, so the loss can’t go to 0, and small differences in it matter", "The pictures only seem better"],
            answer: 1,
            explain: <>The loss consists mostly of noise that nobody can know. What the network still learns shows up in the fourth decimal place. So judge by pictures and by <Link href="/learn/gans/scoring" style={link}>a score</Link>, not by the loss.</>,
          }]}
        />

        <Backlinks items={[{ label: "Repairing noise", href: "/learn/autoencoders/repairing-noise" }, { label: "Jumping to any step", href: `${R}/any-step` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/undoing-one-step", label: "Learning to undo one step" }} next={{ href: "/learn/diffusion/one-step-by-hand", label: "One step by hand" }} />
    </article>
  );
}
