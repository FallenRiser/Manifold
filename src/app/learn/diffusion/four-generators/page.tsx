import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FourGeneratorsLab } from "@/components/labs/FourGeneratorsLab";

export const metadata = {
  title: "Four generators, one test — Manifold",
  description:
    "VAE, GAN, normalising flow and diffusion on the same small digits, three starts each, against a simple bell curve in PCA space: quality, variety, drawing time and training time. What the ranking says and what it doesn't.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.four as unknown as Record<string, Record<string, number>>;
const ROWS = ["a bell curve in PCA space", "VAE", "GAN", "stretched bell curve", "diffusion, 50 steps"];
const ms = (v: number) => (v < 1000 ? `${Math.round(v)} ms` : `${(v / 1000).toFixed(1)} s`);

export default function FourGeneratorsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Four generators, one test</>}
        intro={<>Everybody has shown their finest pictures. Now all of them get the same 1,200 digits, three attempts, the same jury and a stopwatch. And a simple bell curve runs along.</>}
      />

      <div className="lesson">
        <h2>The rules</h2>
        <p>
          All of them learn from the same 1,200 little digits, 8 by 8 pixels. Each makes 1,000 new ones. A classifier trained on real digits, which none of them has ever met, does the judging. Every number is the mean of three starts. And so that nobody gets praised for nothing, there&rsquo;s a <strong>simple rival</strong>: a bell curve in the space of the first 16 <Link href="/learn/pca" style={link}>principal components</Link>. No network, no training.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Who comes out on top in the overall score, the distance to the real digits?</>}
          options={["The GAN, because it had a detective", "Diffusion", "The simple bell curve, because the digits are so small"]}
          nudge="Locked in. The lab sorts them by whatever you ask for."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Click through the five questions and watch who changes places. Is there one that&rsquo;s never last? Who pays for quality with time, and when: in training or in drawing?</>}
          insight={<>No one wins everything. On the distance to real digits, the GAN is far ahead with {Q.GAN.far.toFixed(2)}, while real digits score {Q["real digits"].far.toFixed(2)} and diffusion {Q["diffusion, 50 steps"].far.toFixed(2)}. On clearly recognised digits, diffusion leads with {share(Q["diffusion, 50 steps"].clear)}, against {share(Q.GAN.clear)} for the GAN. The one that&rsquo;s never last is the VAE, and it&rsquo;s the fastest at drawing. Diffusion pays when drawing, {ms(Q["diffusion, 50 steps"]["1,000 pictures, ms"])} for 1,000 pictures against {ms(Q.GAN["1,000 pictures, ms"])} for the GAN. The GAN pays in training: {Math.round(Q.GAN["training, s"])} seconds against {Math.round(Q["diffusion, 50 steps"]["training, s"])}.</>}
        >
          <FourGeneratorsLab />
        </LabFrame>

        <h2>The whole table</h2>
        <Facts
          head={["", "Clearly recognised", "Kinds", "Distance", "1,000 pictures", "Training"]}
          nums={[1, 2, 3, 4, 5]}
          rows={[...ROWS.map((k) => [k, share(Q[k].clear), Q[k].kinds.toFixed(1), Q[k].far.toFixed(1), ms(Q[k]["1,000 pictures, ms"]), k.startsWith("a bell") ? "none" : `${Math.round(Q[k]["training, s"])} s`]), ["real digits", share(Q["real digits"].clear), Q["real digits"].kinds.toFixed(1), Q["real digits"].far.toFixed(1), "", ""]]}
        />
        <p>
          So the winner depends on the question: the GAN for the overall picture, diffusion for single clear digits, the VAE for speed and an easy life. And the simple rival is beaten on clarity, but not by everyone on distance: the stretched bell curve comes out behind it. This is three starts of small networks on 8 by 8 digits, and the two measures disagree, so a single score could crown any of them. On large photos, diffusion has overtaken GANs on both, and that&rsquo;s why most picture generators today use it.
        </p>

        <h2>What this test doesn&rsquo;t say</h2>
        <ul>
          <li><strong>It&rsquo;s small.</strong> 64 pixels are no photo. With large pictures, the simple bell curve falls far behind, and the blur of the VAE becomes much more visible.</li>
          <li><strong>It isn&rsquo;t quite fair to the others.</strong> The diffusion model was told which digit to paint, 100 of each. The other three had to find the kinds on their own.</li>
          <li><strong>The jury is a network.</strong> &ldquo;Clearly recognised&rdquo; isn&rsquo;t the same as &ldquo;beautiful&rdquo;. A generator could learn to please the jury (<Link href="/learn/gans/scoring" style={link}>more on that</Link>).</li>
          <li><strong>I tuned them all a little, and none of them for a long time.</strong> With a week of care, places next to each other might swap.</li>
        </ul>

        <h2>Side by side</h2>
        <Facts
          head={["", "VAE", "GAN", "Stretched bell curve", "Diffusion"]}
          rows={[
            ["learns by", "a bound", "a game", "the exact likelihood", "guessing noise"],
            ["training", "calm", "nervous", "calm", "very calm"],
            ["drawing", "one pass", "one pass", "one pass", "4 to 50 passes"],
            ["typical fault", "blur", "missing kinds", "odd in-between things", "slow"],
            ["density", "a lower bound", "none", "exact", "via many steps"],
            ["small code", "yes", "only from noise to picture", "no, same size", "no, but works inside one"],
          ]}
        />
        <p>
          And in large systems they work together: a <strong>VAE</strong> squeezes, a <strong>detective</strong> sharpens the VAE and the quick student, and <strong>diffusion</strong> or <strong>flow matching</strong> makes up the contents. The question isn&rsquo;t so much who wins, but who does which job.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A colleague shows you 20 wonderful pictures from their GAN and concludes that it&rsquo;s better than your diffusion model. What do you ask first?</>,
            options: ["Which graphics card was used", "Whether the 20 were picked, and what 1,000 unpicked ones look like, in quality and in variety", "How many weights it has"],
            answer: 1,
            explain: <>Chosen examples show the best that a model can do, not what it usually does. And 20 pictures say nothing about what&rsquo;s missing.</>,
          }]}
        />

        <Backlinks items={[{ label: "Scoring made-up things", href: "/learn/gans/scoring" }, { label: "When GANs win", href: "/learn/gans/when-they-win" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/pixel-by-pixel", label: "One pixel after another" }} next={{ href: "/learn/diffusion/fakes-and-marks", label: "Fakes, ownership and marks" }} />
    </article>
  );
}
