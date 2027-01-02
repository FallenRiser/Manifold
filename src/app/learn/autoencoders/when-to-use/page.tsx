import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "When to use which autoencoder — Manifold",
  description:
    "The autoencoder playbook: which kind for which job, the rivals each one has to beat, how wide the middle should be, what to check before you trust the codes, the usual symptoms, and one minute for the interview.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const M = facts.map as unknown as Record<string, { clear: number }>;
const O = (facts.odd as unknown as { means: Record<string, number> }).means;

export default function WhenToUsePage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>When to use which</>}
        intro={<>Squeeze, repair, find faults, make new ones. Five kinds of autoencoders, one table, and the question of whether PCA wouldn&rsquo;t have done.</>}
      />

      <div className="lesson">
        <h2>Which one for what?</h2>
        <Facts
          head={["You want", "Take", "The rival to beat"]}
          rows={[
            ["few numbers for each example", "an ordinary autoencoder", <Link key="a" href="/learn/pca" style={link}>PCA</Link>],
            ["clean pictures from dirty ones", <Link key="b" href={`${R}/repairing-noise`} style={link}>one that learned to repair</Link>, "a simple filter"],
            ["parts that mean something", <Link key="c" href={`${R}/few-units`} style={link}>a sparse one</Link>, "k-means, or non-negative factorisation"],
            ["an alarm for strange things", <Link key="d" href={`${R}/the-odd-one-out`} style={link}>rebuilding error</Link>, "distance to the nearest normal example"],
            ["new examples, and a tidy map", <Link key="e" href={`${R}/cell-by-cell`} style={link}>a VAE</Link>, "a bell curve in PCA space"],
            ["pictures or sound as tokens", <Link key="f" href={`${R}/a-fixed-list`} style={link}>codes from a fixed list</Link>, "k-means on small patches"],
          ]}
        />
        <p>
          Take the last column seriously. In our test with strange digits, plain PCA reached an AUC of {O.pca.toFixed(2)}, the distance to the nearest normal digit {O.nearest.toFixed(2)}, and the autoencoder {O.network.toFixed(2)}. You only know whether it&rsquo;s worth the trouble if you&rsquo;ve measured the simple one.
        </p>

        <h2>How wide should the middle be?</h2>
        <ol>
          <li>Look at the curve of PCA: with how many numbers does it reach 95% of the spread? You&rsquo;ll need at most that many.</li>
          <li>Try a quarter, a half and the whole of it.</li>
          <li>Choose by the <strong>job</strong>, not by the rebuilding error. If the codes are for a classifier, take the width with which the classifier is best on new data.</li>
        </ol>

        <h2>Before you trust the codes</h2>
        <ul>
          <li><strong>Look at what comes out.</strong> Twenty pictures before and after, side by side. What does it leave out? That&rsquo;s exactly what will be missing in the codes.</li>
          <li><strong>Train it twice.</strong> Do neighbours stay neighbours? The axes themselves will be different, and that&rsquo;s normal.</li>
          <li><strong>Walk on the map.</strong> Do small steps make small changes?</li>
          <li><strong>Give it something foreign.</strong> A letter instead of a digit. If it calmly draws a digit, you know that it never says &ldquo;I don&rsquo;t know&rdquo;.</li>
        </ul>

        <h2>Symptoms and suspects</h2>
        <Facts
          head={["You see", "Look here first"]}
          rows={[
            ["it always draws the same mean picture", "VAE: the KL is too strong, or summed differently from the error. Otherwise: steps too large, dead units"],
            ["rebuilding perfect, new ones nonsense", "KL too weak, or you draw from the wrong bell curve"],
            ["blurred", "the squared error. That’s how it is"],
            ["good on training, bad on new ones", "too few examples for this size. Add dirt, make it smaller"],
            ["the alarm doesn’t notice faults", "the network rebuilds faults as well. Narrower"],
          ]}
        />

        <DecisionPoint
          accent={VIOLET}
          question={<>An online shop has 200,000 photos of furniture and wants a function &ldquo;show me similar ones&rdquo;. What do you build?</>}
          options={[
            { label: "An autoencoder on the 200,000 photos, and compare the codes", verdict: "close", response: "It works, but the codes know mainly about pixels: brightness, background, position. Two different chairs on the same carpet would be “similar”." },
            { label: "Take the codes of a network that was trained on millions of photos, and compare those", verdict: "best", response: "Its last layers know about shapes and things, not about pixels. It’s ready in a day. Then let customers judge fifty examples, and only train something of your own if that isn’t enough." },
            { label: "A VAE, because its map has no holes", verdict: "miss", response: "The holes matter only if you want to make new furniture. For searching, the VAE’s blurrier codes are rather a drawback." },
          ]}
        />

        <Callout color={VIOLET} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;An autoencoder learns to reproduce its input through a bottleneck, so the code has to capture what matters. Without non-linearities it&rsquo;s PCA. Denoising and sparse versions force it to learn structure even with a wide code. You can&rsquo;t sample from a plain one, because the latent space has holes. A VAE fixes that: the encoder outputs a distribution, and the loss is the negative ELBO, reconstruction plus KL to a standard normal. We backpropagate through the sampling with the reparameterisation trick. It&rsquo;s a lower bound because the gap is the KL between the approximate and the true posterior. Samples are blurry because a Gaussian likelihood averages over what the code leaves open. If the KL is too strong, you get posterior collapse.&rdquo;
          </p>
        </Callout>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You need new, realistic training examples for a rare class, of which you have 30. Will a VAE trained on these 30 help?</>,
            options: ["Yes, it can make any number of new ones", "Hardly. It can only mix what’s in the 30, and it will mostly learn them by heart", "Yes, if β is large"],
            answer: 1,
            explain: <>A model can&rsquo;t know more about the class than the 30 examples say. Bending and borrowing bring in knowledge from outside, and that&rsquo;s what&rsquo;s missing here.</>,
          }]}
        />

        <Backlinks items={[{ label: "PCA against its alternatives", href: "/learn/pca/vs-alternatives" }, { label: "A forger and a detective", href: "/learn/gans" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/a-fixed-list", label: "Codes from a fixed list (VQ)" }} next={{ href: "/learn/gans", label: "GANs", lead: "Next track:" }} />
    </article>
  );
}
