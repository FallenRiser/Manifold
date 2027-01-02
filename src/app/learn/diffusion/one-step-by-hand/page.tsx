import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { NOISE_PROBLEMS } from "@/content/generative/noise";

export const metadata = {
  title: "One step by hand — Manifold",
  description:
    "Noise schedules, jumping to step t, guessing the clean value from the noise, the reverse mean and spread, a DDIM step, guidance and a straight path, all with small numbers: four worked examples and fourteen problems with complete solutions.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function OneStepByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practice"]}
        title={<>One step by hand</>}
        intro={<>One pixel, a few roots, a throw of the dice. If you&rsquo;ve once ruined and repaired a single number on paper, a model with a billion weights holds no more secrets for you.</>}
      />

      <div className="lesson">
        <h2>Two numbers are enough</h2>
        <p>
          In every one of these problems, a value is a mixture: so much picture, so much noise. The shares are the roots of <M>{r`\bar\alpha`}</M> and <M>{r`1-\bar\alpha`}</M>. The numbers here are chosen so that the roots come out nicely, for instance 0.36 and 0.64, or 0.25 and 0.75.
        </p>

        <FastRoute
          accent={VIOLET}
          moves={[
            [<>&ldquo;How much is left after t steps?&rdquo;</>, <>Multiply all the shares: <M>{r`\bar\alpha_t = \alpha_1\alpha_2\cdots\alpha_t`}</M>, with <M>{r`\alpha = 1-\beta`}</M>.</>],
            [<>&ldquo;Jump to step t&rdquo;</>, <><M>{r`x_t = \sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\varepsilon`}</M></>],
            [<>&ldquo;What lies behind it?&rdquo;</>, <><M>{r`\hat x_0 = (x_t - \sqrt{1-\bar\alpha_t}\,\varepsilon)/\sqrt{\bar\alpha_t}`}</M></>],
            [<>&ldquo;One step back, with dice&rdquo;</>, <><M>{r`\mu = \frac{1}{\sqrt{\alpha_t}}\Big(x_t - \frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon\Big)`}</M></>],
            [<>&ldquo;Jump back, without dice&rdquo;</>, <>Work out <M>{r`\hat x_0`}</M>, then mix again with the shares of the new step and the <em>same</em> noise.</>],
            [<>&ldquo;Push with w&rdquo;</>, <>with + w &middot; (with &minus; without)</>],
            [<>&ldquo;Straight path&rdquo;</>, <><M>{r`x_t = (1-t)\,\varepsilon + t\,x`}</M>, speed <M>{r`x - \varepsilon`}</M></>],
          ]}
          heart={[<>The squares of the two shares add up to 1.</>, <>Whoever knows two of picture, noise and mixture knows the third.</>]}
          careful={[<><M>{r`\alpha_t`}</M> is one step, <M>{r`\bar\alpha_t`}</M> is all of them together. Mixing them up is the most frequent mistake.</>, <>&beta; is a variance. The noise gets multiplied by its <em>root</em>.</>]}
        />

        <Worked
          n={1} accent={VIOLET} verify="0.648, 1.398"
          title="Three steps of ruin at once"
          technique="multiply, then jump"
          given={<>Three steps with &beta; = 0.1, 0.1 and 0.2. The pixel is <M>{"x_0"}</M> = 1. What share of the variance is left after three steps? Where does the pixel end up if the noise is &epsilon; = 1? (Three decimals.)</>}
          read={<>The &alpha;s are 0.9, 0.9 and 0.8.</>}
          plan={<>Multiply the three shares. Then take the roots and mix.</>}
          steps={[
            { do: <>What&rsquo;s left.</>, math: r`\bar\alpha_3 = 0.9\cdot 0.9\cdot 0.8 = 0.648` },
            { do: <>The two shares.</>, math: r`\sqrt{0.648} = 0.8050, \qquad \sqrt{0.352} = 0.5933` },
            { do: <>The mixture.</>, math: r`x_3 = 0.8050\cdot 1 + 0.5933\cdot 1 = 1.3983` },
          ]}
          answer={<>0.648 is left, and the pixel is at 1.398.</>}
          check={<>0.8050&sup2; + 0.5933&sup2; = 1. And you didn&rsquo;t have to go through steps 1 and 2 one by one.</>}
        />

        <Worked
          n={2} accent={VIOLET} verify="0.5"
          title="Look behind the noise"
          technique="solve the mixture for the picture"
          given={<>At step t, <M>{r`\bar\alpha_t`}</M> = 0.36. You see <M>{"x_t"}</M> = 1.1. The network guesses the noise &epsilon; = 1. What does it believe the clean pixel to be?</>}
          read={<>The shares are &radic;0.36 = 0.6 and &radic;0.64 = 0.8.</>}
          plan={<>Take away the noise with its share, then divide by the share of the picture.</>}
          steps={[
            { do: <>Take away the noise.</>, math: r`1.1 - 0.8\cdot 1 = 0.3` },
            { do: <>Bring it back to full strength.</>, math: r`0.3 / 0.6 = 0.5` },
          ]}
          answer={<>0.5.</>}
          check={<>Mix it again: 0.6 &middot; 0.5 + 0.8 &middot; 1 = 1.1. That&rsquo;s what we saw.</>}
        />

        <Worked
          n={3} accent={VIOLET} verify="0.95, 0.172"
          title="One step back, with dice"
          technique="the middle of the way back"
          given={<>&beta;<sub>t</sub> = 0.2, so &alpha;<sub>t</sub> = 0.8. Before this step, <M>{r`\bar\alpha_{t-1}`}</M> = 0.45, after it <M>{r`\bar\alpha_t`}</M> = 0.36. You see 1.1, and the guessed noise is 1. Where&rsquo;s the middle of the way back (two decimals), and what&rsquo;s the exact variance of the way back, <M>{r`\tilde\beta_t`}</M> (three decimals)?</>}
          read={<>0.45 &middot; 0.8 = 0.36, so the numbers fit together.</>}
          plan={<>Put them into the formula for the middle. The variance is <M>{r`\frac{1-\bar\alpha_{t-1}}{1-\bar\alpha_t}\beta_t`}</M>.</>}
          steps={[
            { do: <>The part of the noise that&rsquo;s taken away.</>, math: r`\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\,\varepsilon = \frac{0.2}{0.8}\cdot 1 = 0.25` },
            { do: <>The middle.</>, math: r`\mu = \frac{1.1 - 0.25}{\sqrt{0.8}} = \frac{0.85}{0.8944} = 0.950` },
            { do: <>The variance.</>, math: r`\tilde\beta_t = \frac{0.55}{0.64}\cdot 0.2 = 0.172` },
          ]}
          answer={<>The middle is 0.95, the variance 0.172.</>}
          check={<>The other formula, with the clean pixel 0.5 from example 2: <M>{r`\frac{\sqrt{0.45}\cdot 0.2}{0.64}\cdot 0.5 + \frac{\sqrt{0.8}\cdot 0.55}{0.64}\cdot 1.1 = 0.105 + 0.846 = 0.950`}</M>. Both ways lead to the same place.</>}
        />

        <Worked
          n={4} accent={VIOLET} verify="1"
          title="A jump back without dice, with a push"
          technique="push, look behind, mix again"
          given={<>You&rsquo;re at <M>{r`\bar\alpha`}</M> = 0.36 with <M>{"x"}</M> = 1.1. With the order, the network guesses 0.8, without it 0.6. The push is w = 1. Now jump to <M>{r`\bar\alpha`}</M> = 0.64 without dice. Where do you land?</>}
          read={<>Shares now: 0.6 and 0.8. Shares after the jump: 0.8 and 0.6.</>}
          plan={<>First the pushed noise, then the clean pixel, then mix again with the new shares.</>}
          steps={[
            { do: <>The pushed guess.</>, math: r`0.8 + 1\cdot(0.8 - 0.6) = 1` },
            { do: <>The clean pixel.</>, math: r`\hat x_0 = \frac{1.1 - 0.8\cdot 1}{0.6} = 0.5` },
            { do: <>Mix again.</>, math: r`0.8\cdot 0.5 + 0.6\cdot 1 = 1` },
          ]}
          answer={<>At 1.</>}
          check={<>The picture&rsquo;s share has grown from 0.3 to 0.4 and that of the noise has fallen from 0.8 to 0.6. Both go in the right direction.</>}
        />

        <h2>Practice</h2>
        <p>Fourteen problems, easy ones first. A calculator is fine for the roots.</p>
        <Practice accent={VIOLET} problems={NOISE_PROBLEMS} />

        <Backlinks items={[{ label: "Jumping to any step", href: `${R}/any-step` }, { label: "The bound by hand", href: "/learn/autoencoders/bound-by-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/guess-the-noise", label: "The loss: guess the noise" }} next={{ href: "/learn/diffusion/why-that-loss", label: "Why that loss is right" }} />
    </article>
  );
}
