import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { BOUND_PROBLEMS } from "@/content/generative/bound";

export const metadata = {
  title: "ELBO and KL by hand — Manifold",
  description:
    "The KL divergence between two bell curves, its slopes, the reparameterisation trick with numbers, reconstruction error in nats and bits, and the bound for small worlds with two causes: four worked examples and fourteen problems with complete solutions.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BoundByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practice"]}
        title={<>ELBO and KL by hand</>}
        intro={<>A formula with four terms, and nearly every question about variational autoencoders comes down to it. After fifteen minutes, you&rsquo;ll read it like a price list.</>}
      />

      <div className="lesson">
        <h2>A price list</h2>
        <p>The KL part charges for everything that sets a guess apart from the standard bell curve. Learn to read the three terms one by one, and most problems turn into mental arithmetic.</p>

        <FastRoute
          accent={VIOLET}
          moves={[
            [<>&ldquo;KL to the standard bell curve&rdquo;</>, <><M>{r`\tfrac12(\mu^2 + \sigma^2 - 1 - \ln\sigma^2)`}</M> for each hidden number, then add up.</>],
            [<>&ldquo;Given: the log-variance&rdquo;</>, <><M>{r`\sigma^2 = e^{\ell}`}</M>, and <M>{r`\ln\sigma^2 = \ell`}</M> stands there already.</>],
            [<>&ldquo;Draw a z&rdquo;</>, <>&mu; + &sigma; times the die. Not &sigma;&sup2;!</>],
            [<>&ldquo;Slope with respect to &mu; or &sigma;&rdquo;</>, <>Through z: times 1, or times the die. From the KL: &mu;, and &sigma; &minus; 1/&sigma;.</>],
            [<>&ldquo;Small world with two causes&rdquo;</>, <>Add up: chance of the cause times chance of what you see. Bayes for the way back.</>],
            [<>&ldquo;In bits&rdquo;</>, <>Divide by ln 2 = 0.693.</>],
          ]}
          heart={[<>KL = 0 exactly for &mu; = 0, &sigma; = 1.</>, <>log p(x) = ELBO + KL(guess to truth).</>]}
          careful={[<>The ELBO is subtracted from, never added to: a larger KL makes it smaller.</>, <>KL isn&rsquo;t symmetric. The guess stands in front.</>]}
        />

        <Worked
          n={1} accent={VIOLET} verify="0.5, 0.318, 0.818"
          title="Two terms, one price"
          technique="shift and spread separately"
          given={<>A hidden number has the middle &mu; = 1 and the spread &sigma; = 0.5. How much does the shift cost, how much the spread, and what&rsquo;s the KL divergence to the standard bell curve? (Three decimals.)</>}
          read={<>The formula splits into a part with &mu; and a part with &sigma;.</>}
          plan={<>Work out <M>{r`\tfrac12\mu^2`}</M> and <M>{r`\tfrac12(\sigma^2 - 1 - \ln\sigma^2)`}</M>, and add them.</>}
          steps={[
            { do: <>The shift.</>, math: r`\tfrac12\cdot 1^2 = 0.5` },
            { do: <>For the spread: the variance and its logarithm.</>, math: r`\sigma^2 = 0.25, \qquad \ln 0.25 = -1.386` },
            { do: <>Its price.</>, math: r`\tfrac12(0.25 - 1 + 1.386) = \tfrac12\cdot 0.636 = 0.318` },
            { do: <>Together.</>, math: r`0.5 + 0.318 = 0.818` },
          ]}
          answer={<>0.5 for the shift, 0.318 for the spread, 0.818 altogether.</>}
          check={<>Both are positive, as they must be. In bits, it&rsquo;s 0.818 / 0.693 = 1.18. That&rsquo;s how much this number tells you about the picture.</>}
          trap={<>ln 0.25 is negative, and minus a negative number is plus. If you get a negative price, you&rsquo;ve lost this sign.</>}
        />

        <Worked
          n={2} accent={VIOLET} verify="1.1, 2.2, 0.88, 0.4"
          title="Through the dice and back"
          technique="chain rule through z"
          given={<>&mu; = 0.3, &sigma; = 2, and the die shows &epsilon; = 0.4. The loss is <M>{r`z^2`}</M>. What&rsquo;s z, and what are the slopes with respect to &mu; and &sigma;? Then the same loss, but with &epsilon; = &minus;0.4: what&rsquo;s the slope with respect to &sigma; there?</>}
          read={<>z = &mu; + &sigma;&epsilon;. The die is a fixed number now.</>}
          plan={<>Work out z, then the slope of the loss at z, then multiply by <M>{r`\partial z/\partial\mu = 1`}</M> and <M>{r`\partial z/\partial\sigma = \varepsilon`}</M>.</>}
          steps={[
            { do: <>The hidden number.</>, math: r`z = 0.3 + 2\cdot 0.4 = 1.1` },
            { do: <>The slope at z, and so for &mu;.</>, math: r`2z = 2.2, \qquad \frac{\partial L}{\partial\mu} = 2.2\cdot 1 = 2.2` },
            { do: <>For &sigma;, times the die.</>, math: r`\frac{\partial L}{\partial\sigma} = 2.2\cdot 0.4 = 0.88` },
            { do: <>With the other throw, z = &minus;0.5.</>, math: r`2\cdot(-0.5)\cdot(-0.4) = 0.4` },
          ]}
          answer={<>z = 1.1, slopes 2.2 and 0.88. With the other throw, the slope for &sigma; is 0.4.</>}
          check={<>Both slopes for &sigma; are positive. That makes sense: the loss z&sup2; wants z near 0, and a wide spread throws it far away. So &sigma; should get smaller.</>}
        />

        <Worked
          n={3} accent={VIOLET} verify="0.35, 6/7, -1.050"
          title="A world with two causes"
          technique="add up, then turn round"
          given={<>The hidden cause is A or B, each with one half. With A, you see a wet street in 60% of the cases, with B in 10%. How likely is a wet street? How likely is A if it&rsquo;s wet? And what&rsquo;s log p(wet), to three decimals?</>}
          read={<>p(z) = &frac12;, and p(x|z) is 0.6 or 0.1.</>}
          plan={<>Add up over both causes, then Bayes, then the logarithm.</>}
          steps={[
            { do: <>Both ways to a wet street.</>, math: r`0.5\cdot 0.6 + 0.5\cdot 0.1 = 0.35` },
            { do: <>The share that comes from A.</>, math: r`\frac{0.3}{0.35} = \frac67` },
            { do: <>The logarithm.</>, math: r`\ln 0.35 = -1.050` },
          ]}
          answer={<>35%, <M>{r`\tfrac67`}</M> (about 86%), and &minus;1.050.</>}
          check={<>Before, A had one half. Wet streets speak for A, so its chance must rise. And it does.</>}
        />

        <Worked
          n={4} accent={VIOLET} verify="-1.407, 0.357"
          title="The bound for a wrong guess"
          technique="ELBO, then the gap"
          given={<>The same world, and the street is wet. Your guess for the causes is q(A) = q(B) = &frac12;. What&rsquo;s the ELBO? And how large is the gap to log p(x)? (Three decimals.)</>}
          read={<>The guess is the same as the prior, so the KL part is 0.</>}
          plan={<>ELBO = mean of log p(x|z) under q, minus 0. Then compare with &minus;1.050.</>}
          steps={[
            { do: <>The two logarithms.</>, math: r`\ln 0.6 = -0.511, \qquad \ln 0.1 = -2.303` },
            { do: <>Their mean under the guess.</>, math: r`\tfrac12(-0.511 - 2.303) = -1.407` },
            { do: <>The gap.</>, math: r`-1.050 - (-1.407) = 0.357` },
          ]}
          answer={<>&minus;1.407, and 0.357 is missing.</>}
          check={<>The gap must be the KL divergence from the guess (&frac12;, &frac12;) to the truth (6/7, 1/7): <M>{r`\tfrac12\ln\tfrac{7}{12} + \tfrac12\ln\tfrac{7}{2} = 0.357`}</M>. It fits.</>}
        />

        <h2>Practice</h2>
        <Practice accent={VIOLET} problems={BOUND_PROBLEMS} />

        <Backlinks items={[{ label: "The bound you can climb", href: `${R}/the-bound` }, { label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/the-bound", label: "The bound you can climb (ELBO)" }} next={{ href: "/learn/autoencoders/moving-the-dice", label: "Moving the randomness aside" }} />
    </article>
  );
}
