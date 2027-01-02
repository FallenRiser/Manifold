import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "When GANs still win — Manifold",
  description:
    "What GANs do better than diffusion models and VAEs, where they were overtaken, and where the detective lives on inside other systems. A table of the three families, warning signs in training, and one minute for the interview.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.digits as unknown as Record<string, { clear: number; kinds: number }>;
const R8 = facts.ring as unknown as Record<string, { mean: number }>;

export default function WhenTheyWinPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>When they still win</>}
        intro={<>For a few years, every spectacular picture came from a GAN. Then came the diffusion models. Is this track a history lesson?</>}
      />

      <div className="lesson">
        <h2>Three families</h2>
        <Facts
          head={["", "VAE", "GAN", "Diffusion"]}
          rows={[
            ["trained by", "a bound on the likelihood", "a game", "removing noise, step by step"],
            ["training", "calm", "touchy", "calm"],
            ["single pictures", "soft", "sharp", "sharp"],
            ["variety", "good", "something is often missing", "very good"],
            ["one picture takes", "one pass", "one pass", "20 to 1,000 passes"],
            ["can it say how likely a picture is?", "roughly", "no", "roughly"],
            ["from a picture back to the code", "yes, the encoder", "no, you have to search", "yes, with effort"],
          ]}
        />

        <PredictPrompt
          accent={VIOLET}
          prompt={<>In which row does the GAN have its greatest advantage?</>}
          options={["Training", "Variety", "How long one picture takes"]}
          nudge="Locked in."
        />
        <p>A single pass through the network, and the picture is there, in a few milliseconds. That&rsquo;s the main reason why GANs are still around.</p>

        <h2>Where they&rsquo;re still used</h2>
        <ul>
          <li><strong>When it has to be fast.</strong> Sharpening video while it&rsquo;s playing, effects in the phone camera, computer games.</li>
          <li><strong>As a voice.</strong> Many speech programs first plan a spectrogram and then let a GAN turn it into sound, thousands of values for each millisecond.</li>
          <li><strong>As a detective inside something else.</strong> The VAEs that squeeze pictures for large diffusion models are trained with a detective, so that they stay sharp.</li>
          <li><strong>For speeding up diffusion.</strong> A model that needs 50 steps is trained further with a detective until it gets by with one to four.</li>
          <li><strong>With one narrow kind of picture.</strong> Faces, or cells under the microscope, with few examples.</li>
        </ul>
        <p>So the <em>game</em> has stayed, even where the forger has become something else.</p>

        <h2>Warning signs in training</h2>
        <Facts
          head={["You see", "It probably means", "Try first"]}
          rows={[
            ["the detective’s loss goes to 0", <Link key="a" href={`${R}/too-good`} style={link}>it has won too early</Link>, "a penalty on steepness, smaller steps for it"],
            ["the pictures all look alike", <Link key="b" href={`${R}/one-trick`} style={link}>stuck on one trick</Link>, "Wasserstein with a penalty, show it whole piles"],
            ["the same few pictures keep coming back in turn", "they’re running in circles", "a mean of the weights, less momentum"],
            ["a checkerboard pattern", "enlarging with overlapping windows", "enlarge first, then slide a window over it"],
            ["both losses calm, pictures bad", "the detective is too weak", "make it larger"],
          ]}
        />

        <h2>What our measurements said</h2>
        <p>
          In the ring of eight clusters, the ordinary game reached {R8["as strong as each other"].mean.toFixed(1)} clusters on average, the version with moving earth {R8["moving earth, gentle detective"].mean.toFixed(1)}. With the digits, the best GAN made pictures of which {share(Q["moving earth"].clear)} were clearly recognised, the VAE {share(Q.VAE.clear)}. Those are tiny networks and tiny pictures. But the pattern is the same in the large ones: sharp, and a little forgetful.
        </p>

        <DecisionPoint
          accent={VIOLET}
          question={<>A museum wants visitors to draw a flower on a tablet and see it at once as an oil painting. It must be ready in a tenth of a second, on a small computer. There are 5,000 paintings of flowers. What do you take?</>}
          options={[
            { label: "A large diffusion model from the internet", verdict: "miss", response: "Beautiful, but on a small computer you’d wait half a minute for each picture." },
            { label: "A GAN that turns sketches into pictures, trained on the paintings and on outlines computed from them", verdict: "best", response: "One pass, a few milliseconds. And you get the pairs for free: compute the outlines from each painting, and you have sketch and painting together." },
            { label: "A VAE", verdict: "close", response: "Fast enough and easy to train. But oil paintings live from their brush strokes, and it would iron those out." },
          ]}
        />

        <Callout color={VIOLET} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;A GAN trains a generator against a discriminator. For a fixed generator, the optimal discriminator is p over p plus q, and then the generator minimises the Jensen&ndash;Shannon divergence. In practice we use the non-saturating loss, because log of one minus D has almost no gradient when the discriminator is confident. The typical problems are vanishing gradients, mode collapse and oscillation. The Wasserstein version replaces the divergence by the earth mover&rsquo;s distance, which has a useful gradient even without overlap, and needs a Lipschitz critic, enforced by a gradient penalty or spectral normalisation. I&rsquo;d evaluate with FID at a fixed sample size plus precision and recall, and check nearest neighbours for memorisation. Today I&rsquo;d choose a GAN when I need one-step sampling, otherwise diffusion.&rdquo;
          </p>
        </Callout>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your diffusion model makes excellent pictures in 50 steps. The product needs them in 2. Where could a detective help?</>,
            options: ["Nowhere, that’s another world", "Train the model further so that its result after 2 steps can’t be told from the one after 50 by a detective", "Replace the model with a GAN"],
            answer: 1,
            explain: <>With 2 steps and the squared error alone, it would get blurry. The detective demands sharpness. That&rsquo;s how many fast picture generators are made today.</>,
          }]}
        />

        <Backlinks items={[{ label: "When to use which autoencoder", href: "/learn/autoencoders/when-to-use" }, { label: "Scoring made-up pictures", href: `${R}/scoring` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/scoring", label: "Scoring made-up pictures" }} next={{ href: "/learn/diffusion", label: "Diffusion and flows", lead: "Next track:" }} />
    </article>
  );
}
