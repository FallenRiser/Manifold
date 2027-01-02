import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { GAME_PROBLEMS } from "@/content/generative/game";

export const metadata = {
  title: "The game by hand — Manifold",
  description:
    "The best detective from two tables, the value of the game, Jensen-Shannon and earth mover's distance, the push of the two forger losses, and the smallest GAN with its circles: four worked examples and fourteen problems with complete solutions.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function GameByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practice"]}
        title={<>The game by hand</>}
        intro={<>Three kinds of pictures, two tables of chances, one best answer for each. More than that isn&rsquo;t needed to play the whole theory through on a sheet of paper.</>}
      />

      <div className="lesson">
        <h2>Tables instead of networks</h2>
        <p>If there are only three or four kinds of pictures, a distribution is a short list of numbers. Then you can work out everything that networks only approximate: the perfect detective, the value of the game, and the distance the forger still has to go.</p>

        <FastRoute
          accent={VIOLET}
          moves={[
            [<>&ldquo;What does the best detective say?&rdquo;</>, <>real : (real + forged), at each place.</>],
            [<>&ldquo;Value of the game&rdquo;</>, <>Mean of log D over the real ones, plus mean of log(1 &minus; D) over the forged ones.</>],
            [<>&ldquo;How often is it right?&rdquo;</>, <>At each place, take the larger of the two. Half the sum.</>],
            [<>&ldquo;Jensen&ndash;Shannon&rdquo;</>, <>(value + log 4) / 2. No common place at all: log 2.</>],
            [<>&ldquo;Earth to carry&rdquo;</>, <>On a line: add up the absolute differences of the running sums, times the distance of the places.</>],
            [<>&ldquo;How hard is the forger pushed?&rdquo;</>, <>By log(1 &minus; D): D. By &minus;log D: 1 &minus; D.</>],
          ]}
          heart={[<>&minus;log 4 = &minus;1.386 is the value when nobody can tell them apart.</>, <>D / (1 &minus; D) = real / forged.</>]}
          careful={[<>The means are taken with different weights: the first with the real chances, the second with the forged ones.</>, <>0 &middot; log 0 counts as 0.</>]}
        />

        <Worked
          n={1} accent={VIOLET} verify="3/4, 1/3, 0.7"
          title="The perfect detective for two places"
          technique="real : (real + forged)"
          given={<>There are two kinds of pictures. Real: A 60%, B 40%. Forged: A 20%, B 80%. What does the best detective say about A and about B? How often is it right if half of what it sees is real?</>}
          read={<>p = (0.6, 0.4), q = (0.2, 0.8).</>}
          plan={<>Divide at each place. For the hits, take the larger number at each place, add up and halve.</>}
          steps={[
            { do: <>About A.</>, math: r`\frac{0.6}{0.6 + 0.2} = \frac34` },
            { do: <>About B.</>, math: r`\frac{0.4}{0.4 + 0.8} = \frac13` },
            { do: <>It says &ldquo;real&rdquo; to A and &ldquo;fake&rdquo; to B.</>, math: r`\tfrac12(0.6 + 0.8) = 0.7` },
          ]}
          answer={<><M>{r`\tfrac34`}</M> and <M>{r`\tfrac13`}</M>, and it&rsquo;s right in 70% of the cases.</>}
          check={<>70% lies between 50% (can&rsquo;t be told apart) and 100% (nothing in common). And the overlap, 0.2 + 0.4 = 0.6, gives the same: 1 &minus; 0.6/2 = 0.7.</>}
        />

        <Worked
          n={2} accent={VIOLET} verify="-1.214, 0.086"
          title="The value of that game"
          technique="two means with two weights"
          given={<>The same two tables. What&rsquo;s the value of the game with the best detective, and what&rsquo;s the Jensen&ndash;Shannon divergence? (Three decimals.)</>}
          read={<>D = &frac34; at A and &#8531; at B.</>}
          plan={<>log D weighted with the real chances, log(1 &minus; D) with the forged ones. Then add log 4 and halve.</>}
          steps={[
            { do: <>Real ones.</>, math: r`0.6\ln 0.75 + 0.4\ln\tfrac13 = -0.1726 - 0.4394 = -0.6120` },
            { do: <>Forged ones.</>, math: r`0.2\ln 0.25 + 0.8\ln\tfrac23 = -0.2773 - 0.3244 = -0.6016` },
            { do: <>The value.</>, math: r`-0.6120 - 0.6016 = -1.2136` },
            { do: <>Jensen&ndash;Shannon.</>, math: r`\tfrac12(-1.2136 + 1.3863) = 0.0863` },
          ]}
          answer={<>&minus;1.214, and 0.086.</>}
          check={<>The value lies above &minus;1.386, so the detective has something to go by. And JS lies far below log 2 = 0.693, because the two overlap a lot.</>}
        />

        <Worked
          n={3} accent={VIOLET} verify="2.1, 0.693"
          title="Carrying earth"
          technique="running sums"
          given={<>Places 0, 1, 2, 3 on a line. Real: (0.5, 0.5, 0, 0). Forged: (0, 0, 0.4, 0.6). How much earth has to be carried how far? What&rsquo;s JS? (Three decimals.)</>}
          read={<>No place is used by both.</>}
          plan={<>Running sums of both, absolute differences, add up. For JS: nothing in common, so log 2.</>}
          steps={[
            { do: <>Running sums, real and forged.</>, math: r`(0.5,\ 1,\ 1,\ 1), \qquad (0,\ 0,\ 0.4,\ 1)` },
            { do: <>Differences.</>, math: r`0.5 + 1 + 0.6 + 0 = 2.1` },
          ]}
          answer={<>2.1, and JS = log 2 = 0.693.</>}
          check={<>By the means: the real ones lie at 0.5 on average, the forged ones at 2.6. Since everything moves in the same direction, the cost is the difference, 2.1.</>}
        />

        <Worked
          n={4} accent={VIOLET} verify="0.03, 0.97, 32"
          title="Who pushes harder?"
          technique="D against 1 − D"
          given={<>The detective gives a forged picture the raw score with D = 0.03. How hard does each of the two losses push, measured at the raw score? How many times as hard is the second one, to the nearest whole number?</>}
          read={<>The formula as it stands is log(1 &minus; D), the usual one &minus;log D.</>}
          plan={<>The slope of the first with respect to the raw score is &minus;D, that of the second &minus;(1 &minus; D). Take the sizes.</>}
          steps={[
            { do: <>The formula as it stands.</>, math: r`0.03` },
            { do: <>The usual change.</>, math: r`1 - 0.03 = 0.97` },
            { do: <>The ratio.</>, math: r`\frac{0.97}{0.03} = 32.3` },
          ]}
          answer={<>0.03 and 0.97, so 32 times as hard.</>}
          check={<>At D = 0.5, both would push with 0.5. Above that, the first one is louder, but then the forger is doing fine anyway.</>}
        />

        <h2>Practice</h2>
        <Practice accent={VIOLET} problems={GAME_PROBLEMS} />

        <Backlinks items={[{ label: "The best possible detective", href: `${R}/the-best-detective` }, { label: "Moving earth instead", href: `${R}/moving-earth` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/what-the-forger-minimises", label: "What the forger is really minimising" }} next={{ href: "/learn/gans/too-good", label: "When the detective is too good" }} />
    </article>
  );
}
