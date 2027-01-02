import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { SpotFakeLab } from "@/components/labs/SpotFakeLab";

export const metadata = {
  title: "A forger and a detective — Manifold",
  description:
    "Generative adversarial networks: two networks that train each other, one makes pictures from random numbers, the other tells real from made up. Play the detective yourself, against a trained forger, and watch a tiny game in the browser.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeGame = `rng = np.random.default_rng(1)
def layer(a, b, size=1.0):
    return Tensor(rng.normal(size=(a, b)) * size * np.sqrt(1 / a)), Tensor(np.zeros(b))

# The truth: numbers around 4. The forger turns dice into numbers. The detective gives a score: real or not?
(G1, g1), (G2, g2) = layer(1, 16), layer(16, 1)
(D1, d1), (D2, d2) = layer(1, 16), layer(16, 2, 0.1)
forge  = lambda dice: tanh(dice @ G1 + g1) @ G2 + g2
detect = lambda x: tanh(x @ D1 + d1) @ D2 + d2                       # two scores: fake, real

forger, detective = Adam([G1, g1, G2, g2], step_size=0.01), Adam([D1, d1, D2, d2], step_size=0.01)
real_is, fake_is = np.ones(64, dtype=int), np.zeros(64, dtype=int)

for step in range(2401):
    real = Tensor(rng.normal(4, 0.5, size=(64, 1)))
    fake = Tensor(forge(Tensor(rng.normal(size=(64, 1)))).value)     # a copy: the forger isn't trained now
    (loss(detect(real), real_is) + loss(detect(fake), fake_is)).backward()
    detective.step()

    loss(detect(forge(Tensor(rng.normal(size=(64, 1))))), real_is).backward()      # "please say real"
    forger.step()
    for w in detective.weights: w.grad = 0                           # the detective doesn't learn from this
    if step % 300 == 0:
        x = forge(Tensor(rng.normal(size=(2000, 1)))).value
        print(f"step {step:4}: forged numbers around {x.mean():5.2f}, spread {x.std():.2f}   (the truth: 4.00 and 0.50)")`;
const outGame = `step    0: forged numbers around  0.04, spread 0.98   (the truth: 4.00 and 0.50)
step  300: forged numbers around  2.05, spread 0.20   (the truth: 4.00 and 0.50)
step  600: forged numbers around  5.72, spread 0.16   (the truth: 4.00 and 0.50)
step  900: forged numbers around  4.68, spread 0.20   (the truth: 4.00 and 0.50)
step 1200: forged numbers around  5.27, spread 0.14   (the truth: 4.00 and 0.50)
step 1500: forged numbers around  4.97, spread 0.14   (the truth: 4.00 and 0.50)
step 1800: forged numbers around  3.24, spread 0.12   (the truth: 4.00 and 0.50)
step 2100: forged numbers around  4.68, spread 0.11   (the truth: 4.00 and 0.50)
step 2400: forged numbers around  4.24, spread 0.09   (the truth: 4.00 and 0.50)`;

export default function GansPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Beginner"]}
        title={<>A forger and a detective</>}
        intro={<>One of them paints banknotes, the other looks for forgeries. Each time the detective catches one, the forger learns what gave it away. After a year, both are excellent. That&rsquo;s the whole idea.</>}
      />

      <div className="lesson">
        <h2>How do you teach somebody to paint?</h2>
        <p>
          You want a network that makes pictures. It gets random numbers and turns them into pixels. But what&rsquo;s its loss? &ldquo;Look like a real picture&rdquo; isn&rsquo;t a formula. On the page <Link href="/learn/autoencoders/why-blurry" style={link}>Why it&rsquo;s blurry</Link>, you saw what happens if you compare pixel by pixel: it paints the mean of everything.
        </p>
        <p>
          In 2014, somebody had an idea in a bar. If you can&rsquo;t write the loss down, let a <strong>second network</strong> learn it. It gets real pictures and made-up ones and has to tell them apart. Whatever it discovers, blurred edges, a missing corner, tells the first network what it still has to improve.
        </p>
        <Facts
          head={["", "The forger", "The detective"]}
          rows={[["in books", "generator, G", "discriminator, D"], ["gets", "random numbers", "a picture, real or forged"], ["gives", "a picture", "how sure it is that the picture is real"], ["wants", "the detective to say “real”", "to be right"], ["ever sees a real picture?", "never!", "all the time"]]}
        />
        <p>The last row is the strange part. The forger never sees a real picture. It learns only from what the detective says about its own. Such a pair is called a <strong>GAN</strong>, <em>generative adversarial network</em>.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A forger was trained on our little digits. Real ones and its own are now in front of you, mixed. How many out of 8 will you judge correctly?</>}
          options={["All 8, computers can’t do that", "About 5 or 6", "4, so no better than a coin"]}
          nudge="Locked in. Play at least three rounds."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Mark the ones you think are made up, then look at the verdict. Play three rounds. What gives the forgeries away? Write it down in one sentence, as advice for the forger.</>}
          insight={<>With such small pictures, it&rsquo;s hard. Many people end up somewhere between 5 and 6 of 8. Usually it&rsquo;s stray grey pixels or strokes that end in nowhere. Exactly such a hint is what the detective gives, only not in words but as a slope for every pixel: brighter here, darker there.</>}
        >
          <SpotFakeLab />
        </LabFrame>

        <h2>The smallest forgery in the world</h2>
        <p>Instead of pictures, single numbers. The real ones lie around 4. The forger begins somewhere else and doesn&rsquo;t know the number 4. It only hears how the detective judges:</p>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeGame} />
        <CodeOutput>{outGame}</CodeOutput>
        <p>
          It finds its way into the neighbourhood of the 4, only through the reactions of its opponent. (If you press Run, your numbers will look different from the third line on. In this game, even a difference in the last decimal place grows into another course. That&rsquo;s a first hint.) But look at the numbers more closely, because the two great troubles of this track are already there. The mean doesn&rsquo;t settle down as in an ordinary training. It swings past the goal, comes back, and wanders on. In a GAN, there&rsquo;s no valley that you could roll down into, because each of the two walks on ground that the other one is moving. And the <em>spread</em> is far too small, about 0.1 instead of 0.5. The forger has noticed that it&rsquo;s enough to say nearly the same number every time.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>After a long training, the detective is right in exactly half of the cases. Is that bad?</>,
            options: ["Yes, it has failed", "No, that’s the goal: the forgeries can’t be told from real ones any more", "It means the forger has stopped learning"],
            answer: 1,
            explain: <>If real and forged look alike, there&rsquo;s nothing left but guessing. (It could also be that the detective is simply too weak. So always look at the pictures as well.)</>,
          }]}
        />

        <Backlinks items={[{ label: "Why VAEs are blurry", href: "/learn/autoencoders/why-blurry" }, { label: "A small engine", href: "/learn/recurrent-networks/a-small-engine" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders", label: "Autoencoders and VAEs" }} next={{ href: "/learn/gans/the-formula", label: "The game as one formula" }} />
    </article>
  );
}
