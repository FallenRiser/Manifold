import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The generative playbook — Manifold",
  description:
    "Which generator for which job, in what order to build, the ten rules from three tracks, a list of typical faults with their causes, and the questions to ask before anything made up goes out into the world.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function GenerativePlaybookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>The generative playbook</>}
        intro={<>Three tracks about making things up: squeezing, cheating, repairing. Here&rsquo;s what to take with you, on one page.</>}
      />

      <div className="lesson">
        <h2>First: do you need one at all?</h2>
        <p>
          A generator is the answer to &ldquo;I need <em>new examples</em> of this kind.&rdquo; It isn&rsquo;t the answer to &ldquo;I want to know what this is&rdquo;, that&rsquo;s a classifier&rsquo;s job. And if you only want a few more training pictures, try <Link href="/learn/convolutional-networks/bending" style={link}>bending the ones you have</Link> first. That takes an afternoon instead of a month, and often it helps more.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You need pictures of rare flaws in screws. You have 80 photos of flaws and 20,000 of good screws. What do you try first?</>}
          options={["Train a diffusion model on the 80 photos", "Learn from the good screws alone and look for what doesn’t fit", "Collect flaws for another year"]}
          nudge="Locked in. The answer is in the first table."
        />

        <h2>Which one for which job?</h2>
        <Facts
          head={["You want to", "Take", "Because"]}
          rows={[
            ["make new pictures or sound, quality first", "a finished diffusion model, adapted", "nobody trains one from nothing for that"],
            ["draw in milliseconds", "a GAN or a quick student", "one pass instead of fifty"],
            ["find what doesn’t fit", "an autoencoder, or PCA first", "needs only good examples"],
            ["get a small code to work with", "a VAE", "a map without holes"],
            ["know how probable something is", "a normalising flow", "the only one with an exact density"],
            ["change a photo a little", "diffusion: ruin halfway, repair", "layout stays, contents change"],
            ["make up tables with numbers", "simple things first: bell curves, copulas, trees", "networks rarely win there"],
          ]}
        />

        <h2>Ten rules</h2>
        <ol>
          <li><strong>Always run something simple alongside.</strong> A bell curve in PCA space costs nothing and shows whether your network can do anything at all.</li>
          <li><strong>Look at pictures, but not only at the best ones.</strong> Take the first 64, unpicked.</li>
          <li><strong>Quality and variety are two things.</strong> Measure both. Nearly every dial trades one for the other.</li>
          <li><strong>A squared error on many possible answers gives their mean.</strong> That&rsquo;s why pictures get blurred, why one step isn&rsquo;t enough, and why the arrows are right.</li>
          <li><strong>Draw with the averaged weights.</strong> It&rsquo;s the cheapest improvement of all.</li>
          <li><strong>Bring the numbers to size 1</strong> before you mix in noise, and check that nothing is left at the end.</li>
          <li><strong>Push gently.</strong> A push of 1 to 4 is usually enough. More makes caricatures.</li>
          <li><strong>Test the parts one by one.</strong> First the squeezing and unfolding, then the rest.</li>
          <li><strong>Look for copies.</strong> For each made-up picture, take the nearest real one and put them side by side.</li>
          <li><strong>The jury mustn&rsquo;t be the coach.</strong> Don&rsquo;t judge with a network that took part in the training.</li>
        </ol>

        <h2>It looks wrong. Why?</h2>
        <Facts
          head={["What you see", "Look here first"]}
          rows={[
            ["everything blurred", "squared error on something ambiguous, or too few steps"],
            ["always the same picture", "GAN stuck on one trick, or pushed far too hard"],
            ["garish colours, hard edges", "push too strong; numbers run out of their range"],
            ["everything medium grey", "something of the picture was left at the last step"],
            ["only noise", "time passed in differently in training and drawing"],
            ["good details, chaotic layout", "too little noise in training for this size"],
            ["small faces and letters broken", "the squeezing, not the diffusion"],
            ["looks familiar", "copied: too few pictures or too many duplicates"],
          ]}
        />

        <h2>Before it goes out</h2>
        <ul>
          <li>Do you know where the training data comes from, and were you allowed to use it?</li>
          <li>Is it visible to people that it&rsquo;s made up?</li>
          <li>What&rsquo;s the worst thing somebody could order? Did you try it yourself?</li>
          <li>Who gets painted when nobody specifies who?</li>
          <li>Is there somebody people can write to, and who takes a picture down?</li>
        </ul>

        <Quiz
          accent={VIOLET}
          quick
          questions={[
            {
              q: <>A model for product photos is to run live on a phone while the user moves a slider. Which one do you begin with?</>,
              options: ["Diffusion with 50 steps", "A small GAN, or a student that needs a single step", "A normalising flow"],
              answer: 1,
              explain: <>Live means about 50 milliseconds. There&rsquo;s time for one pass, not for fifty.</>,
            },
            {
              q: <>Your diffusion model has a better distance to real pictures than your rival&rsquo;s, 4.1 against 4.4, with one start each. Are you better?</>,
              options: ["Yes, smaller is better", "Unknown: with one start each, the difference could be chance. Train several and compare the spread", "No"],
              answer: 1,
              explain: <>Rule zero, valid for the whole site: <Link href="/learn/deep-learning-in-practice" style={link}>one lucky start isn&rsquo;t a result</Link>.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Autoencoders", href: "/learn/autoencoders" }, { label: "GANs", href: "/learn/gans" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/fakes-and-marks", label: "Fakes, ownership and marks" }} next={{ href: "/learn/diffusion/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
