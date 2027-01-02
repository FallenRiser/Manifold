import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { CloudBackLab } from "@/components/labs/CloudBackLab";

export const metadata = {
  title: "Ruin it slowly, then learn to undo it — Manifold",
  description:
    "The idea behind diffusion models: turn pictures into noise in many tiny steps, learn to undo a single one, and then start from pure noise. Watch 260 points find their way back to a ring of eight clusters, live in the browser.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const RL = facts as unknown as Record<"ring" | "ringlong", { modes: number[]; good: number }>;
const codeTiny = `rng = np.random.default_rng(0)
# The data: only two numbers ever occur, -1 and +1. We ruin them in 50 steps and learn to guess the noise.
n = 50
left = np.cos(np.linspace(0.05, 0.99, n) * np.pi / 2) ** 2              # share of the number that's left after each step

(W1, b1) = Tensor(rng.normal(size=(2, 48))), Tensor(np.zeros(48))
(W2, b2) = Tensor(rng.normal(size=(48, 1)) * 0.1), Tensor(np.zeros(1))
guess = lambda x, t: tanh(Tensor(np.concatenate([x, 3 * t / n - 1.5], axis=1)) @ W1 + b1) @ W2 + b2

optimiser = Adam([W1, b1, W2, b2], step_size=0.01)
for step in range(2500):
    x = rng.choice([-1.0, 1.0], size=(128, 1)); t = rng.integers(0, n, size=(128, 1)); noise = rng.normal(size=(128, 1))
    ruined = np.sqrt(left[t]) * x + np.sqrt(1 - left[t]) * noise         # jump straight to step t
    wrong = guess(ruined, t) + (-noise)
    ((wrong * wrong).sum() * (1 / 128)).backward()
    optimiser.step()

x = rng.normal(size=(1000, 1))                                          # start: pure noise
for t in reversed(range(n)):
    e = guess(x, np.full((1000, 1), t)).value
    clean = (x - np.sqrt(1 - left[t]) * e) / np.sqrt(left[t])            # what it believes lies behind
    x = clean if t == 0 else np.sqrt(left[t - 1]) * clean + np.sqrt(1 - left[t - 1]) * e
print("new numbers:", x[:10, 0].round(2))
print(f"close to -1: {(np.abs(x + 1) < 0.2).mean():.0%},  close to +1: {(np.abs(x - 1) < 0.2).mean():.0%},  in between: {(np.abs(np.abs(x) - 1) >= 0.2).mean():.0%}")`;
const outTiny = `new numbers: [ 1.02 -1.02  1.15 -1.06  1.02 -1.1   1.12  1.25 -1.02  1.09]
close to -1: 51%,  close to +1: 46%,  in between: 4%`;

export default function DiffusionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Beginner"]}
        title={<>Ruin it slowly, then learn to undo it</>}
        intro={<>Drop ink into a glass of water. After a while, it&rsquo;s evenly blue. Nobody can turn that back. But film it, and watch only two frames: could you say which one came first?</>}
      />

      <div className="lesson">
        <h2>Destroying is easy</h2>
        <p>
          Take a picture and scatter a tiny bit of noise on it. Then a bit more, and a bit more. After a few hundred such steps, there&rsquo;s nothing left but noise. That&rsquo;s child&rsquo;s play, and you don&rsquo;t need to learn anything for it.
        </p>
        <p>
          The way back looks hopeless. How would you get a picture out of noise? But you don&rsquo;t have to do it in one go. Look at <em>two neighbouring</em> pictures on the way. The one is only a trifle dirtier than the other. Undoing <strong>one such small step</strong> is a manageable task, like the <Link href="/learn/autoencoders/repairing-noise" style={link}>repairing of dirty digits</Link>. A network can learn that.
        </p>
        <p>
          And if it can undo each small step, then start from <strong>fresh noise</strong>, which has never been a picture, and undo step after step after step. In the end there&rsquo;s a picture, one that nobody has ever seen. That&rsquo;s a <strong>diffusion model</strong>. Nearly all the well-known picture generators work like this.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>In the <Link href="/learn/gans/one-trick" style={link}>GAN track</Link>, forgers often reached only some of the eight clusters. How many does a small diffusion model reach?</>}
          options={["About half", "All eight, with every start", "One or two"]}
          nudge="Locked in. Push the time in the lab slowly to the right."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Start with pure noise and move the time forward slowly. When can you first guess that it&rsquo;ll be a ring? Follow the seven orange points: when is it decided to which cluster they belong? Then take other noise and see if a cluster is ever missing.</>}
          insight={<>The ring shows up late. Halfway through, only four in ten points are nearest to the cluster they&rsquo;ll end in, and eight steps before the end it&rsquo;s nine in ten. No cluster is ever missing here, and about 95 of 100 points end inside one.</>}
        >
          <CloudBackLab />
        </LabFrame>
        <p>
          That&rsquo;s one network. Can you rely on it? I trained ten, each from another start, for 4,000 steps. Nine reached all eight clusters, one reached seven. (Of the <Link href="/learn/gans/one-trick" style={link}>ordinary forgers</Link>, four of ten did.) But they paid for it with precision: only {share(RL.ring.good)} of their points lay inside a cluster, the rest somewhere beside it. After twice as much training, as in the lab, it was {share(RL.ringlong.good)}. A forger is the other way round: about 91% of its points were inside a cluster, but often a cluster was missing.
        </p>

        <h2>The whole idea in thirty lines</h2>
        <p>The smallest world there is: only the numbers &minus;1 and +1 occur. The network learns to guess the noise, and then a thousand numbers are drawn from nothing:</p>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeTiny} />
        <CodeOutput>{outTiny}</CodeOutput>
        <p>It found both, about equally often. No detective, no game, no circling. The loss is an ordinary squared error that calmly goes down.</p>

        <h2>What this track is about</h2>
        <Facts
          head={["Question", "Page"]}
          rows={[
            ["How exactly is it ruined?", <Link key="a" href={`${R}/adding-noise`} style={link}>Adding noise, step by step</Link>],
            ["What does the network learn?", <Link key="b" href={`${R}/guess-the-noise`} style={link}>Guess the noise</Link>],
            ["How do you get to a picture, and how fast?", <Link key="c" href={`${R}/from-noise`} style={link}>From noise to a picture</Link>],
            ["How do you tell it what you want?", <Link key="d" href={`${R}/guidance`} style={link}>Pushing towards a label</Link>],
            ["Is there an even simpler way?", <Link key="e" href={`${R}/straight-paths`} style={link}>Straight paths</Link>],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Why many small steps instead of one large one?</>,
            options: ["Because computers like small numbers", "A small step can be undone almost certainly, while for a large one, very many pictures come into question, and the network would have to draw their mean", "To save time"],
            answer: 1,
            explain: <>It&rsquo;s the same trouble as with <Link href="/learn/autoencoders/why-blurry" style={link}>blurred pictures</Link>. If much is open, the best guess is a mean. If only a little is open in each step, the mean does no harm.</>,
          }]}
        />

        <Backlinks items={[{ label: "Repairing noise", href: "/learn/autoencoders/repairing-noise" }, { label: "Stuck on one trick", href: "/learn/gans/one-trick" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans", label: "GANs" }} next={{ href: "/learn/diffusion/adding-noise", label: "Adding noise, step by step" }} />
    </article>
  );
}
