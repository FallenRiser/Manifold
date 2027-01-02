import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { GENERATE_PROBLEMS } from "@/content/generative/mixed";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across autoencoders, GANs, diffusion and flows: densities under a stretching, KL terms, the best detective, schedules, guidance, straight paths, false alarms of detectors, and honest comparisons. Complete solutions.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Squeezing, cheating, repairing, stretching. Sixteen problems from all three tracks about making things up, in no helpful order.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>
          On the three pages by hand, you knew which formula was meant. Here you don&rsquo;t. So first ask yourself what the question is about: squeezing (VAE), a game (GAN), noise (diffusion), a straight path or a stretched piece of rubber (flows).
        </p>

        <FastRoute
          accent={VIOLET}
          moves={[
            [<>&ldquo;Something is mixed with noise&rdquo;</>, <>Shares <M>{r`\sqrt{\bar\alpha}`}</M> and <M>{r`\sqrt{1-\bar\alpha}`}</M>. Solve for whichever is missing.</>],
            [<>&ldquo;Real or forged?&rdquo;</>, <>real : (real + forged).</>],
            [<>&ldquo;KL to the bell curve&rdquo;</>, <><M>{r`\tfrac12(\mu^2 + \sigma^2 - 1 - \ln\sigma^2)`}</M> for each hidden number, then add up.</>],
            [<>&ldquo;A density after stretching&rdquo;</>, <>Go back to z, take the density there, divide by the stretching.</>],
            [<>&ldquo;Straight line&rdquo;</>, <>(1 &minus; t) noise + t data, speed data &minus; noise.</>],
            [<>&ldquo;Is it reported rightly?&rdquo;</>, <>Imagine 10,000 cases and count.</>],
          ]}
          heart={[<>A squared error learns the mean of all the answers that are possible.</>, <>Variances of independent noises add up, spreads don&rsquo;t.</>]}
          careful={[<>One step (&alpha;) or all of them (<M>{r`\bar\alpha`}</M>)?</>, <>The density gets divided by the <em>size</em> of the stretching, never by a negative number.</>]}
        />

        <h2>Practice</h2>
        <Practice accent={VIOLET} problems={GENERATE_PROBLEMS} />

        <Backlinks items={[{ label: "The game by hand", href: "/learn/gans/by-hand" }, { label: "The bound by hand", href: "/learn/autoencoders/bound-by-hand" }, { label: "One step by hand", href: `${R}/one-step-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/playbook", label: "The generative playbook" }} next={{ href: "/learn/seeing-more", label: "Seeing more than a label", lead: "Next track:" }} />
    </article>
  );
}
