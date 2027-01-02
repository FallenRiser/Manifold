import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { SAMPLING_PROBLEMS } from "@/content/language/sampling";

export const metadata = {
  title: "Sampling by hand — Manifold",
  description:
    "Temperature as a power, top-k, top-p and min-p, masks for enforced forms, and the difference between the likeliest word and the likeliest text: four worked examples and fourteen problems with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SamplingByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practice"]}
        title={<>Sampling by hand</>}
        intro={<>Three words, three chances, one temperature. You can do in your head what decides over every single word a chatbot writes.</>}
      />

      <div className="lesson">
        <h2>One trick for everything</h2>
        <p>You could work each of these problems out with e to the power of something. But it&rsquo;s quicker if you think in <strong>ratios</strong>. A cut leaves ratios as they are. A temperature raises them to a power. And at the end, you only have to make sure that it all adds up to 1.</p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;Temperature T&rdquo;</>, <>Raise each chance to the power 1/T, then divide by the new sum. T = &frac12; means squaring, T = 2 means taking roots.</>],
            [<>&ldquo;Top-k&rdquo;</>, <>Keep the first k, divide by their sum.</>],
            [<>&ldquo;Top-p&rdquo;</>, <>Add from the top until p is reached. The word that gets you there stays in.</>],
            [<>&ldquo;Only these words are allowed&rdquo;</>, <>Set the others to 0, divide by what&rsquo;s left.</>],
            [<>&ldquo;How likely is the whole text?&rdquo;</>, <>Multiply. For bits, add.</>],
            [<>&ldquo;Not a single one in n words&rdquo;</>, <><M>{r`(1 - q)^n`}</M>.</>],
          ]}
          heart={[<>A ratio a becomes <M>{r`a^{1/T}`}</M>.</>, <>Scores of <M>{r`\ln a`}</M> give chances in the ratio of the a.</>]}
          careful={[<>Top-p with 0.9 keeps <em>at least</em> 90%, not at most.</>, <>First temperature, then the cut, then make it add up to 1.</>]}
        />

        <Worked
          n={1} accent={BLUE} verify="4/7, 2/7, 1/7, 16/21, 4/21, 1/21"
          title="Cooling down by squaring"
          technique="ratios first"
          given={<>Three words have the scores <M>{r`\ln 4,\ \ln 2,\ 0`}</M>. What are the chances at T = 1, and what are they at T = &frac12;?</>}
          read={<><M>{r`e^{\ln 4} = 4`}</M>. So the chances are in the ratio 4 : 2 : 1.</>}
          plan={<>Divide by the sum. For T = &frac12;, square the ratio and divide again.</>}
          steps={[
            { do: <>The sum at T = 1.</>, math: r`4 + 2 + 1 = 7 \;\Rightarrow\; \tfrac47,\ \tfrac27,\ \tfrac17` },
            { do: <>Square the ratio.</>, math: r`4^2 : 2^2 : 1^2 = 16 : 4 : 1` },
            { do: <>The sum again.</>, math: r`21 \;\Rightarrow\; \tfrac{16}{21},\ \tfrac{4}{21},\ \tfrac{1}{21}` },
          ]}
          answer={<>57%, 29%, 14% and then 76%, 19%, 5%.</>}
          check={<>The favourite has gained, the last one has lost most. And 16 + 4 + 1 = 21, so the three add up to 1.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="4, 0.489"
          title="Where does top-p cut?"
          technique="add from the top"
          given={<>The chances are 0.45, 0.20, 0.14, 0.13, 0.05 and 0.03. Top-p with p = 0.8. How many words stay, and what chance does the first one get (to three decimals)?</>}
          read={<>The words are already in order. The sum has to reach 0.8.</>}
          plan={<>Add up, stop at the first sum that isn&rsquo;t below 0.8, and divide by it.</>}
          steps={[
            { do: <>Two words, three words.</>, math: r`0.45 + 0.20 = 0.65, \qquad 0.65 + 0.14 = 0.79` },
            { do: <>0.79 isn&rsquo;t enough yet, so the fourth comes in as well.</>, math: r`0.79 + 0.13 = 0.92 \ge 0.8` },
            { do: <>Divide by what stays.</>, math: r`\frac{0.45}{0.92} = 0.489` },
          ]}
          answer={<>Four words, and the first one now has 48.9%.</>}
          check={<>From 45% to 48.9%, that&rsquo;s only a little, because only 8% was cut off. If p had been 0.79, one word fewer would have stayed.</>}
          trap={<>Don&rsquo;t stop at 0.79 because it&rsquo;s &ldquo;as good as&rdquo; 0.8. The rule is strict, and so is the program.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="9/14, 5/14"
          title="Only yes or no"
          technique="mask, then scale up"
          given={<>The model gives <em>It</em> 0.4, <em>Yes</em> 0.18, <em>No</em> 0.10 and other words the rest. Only Yes and No are allowed. What are their chances then?</>}
          read={<>Everything that&rsquo;s forbidden gets the chance 0. What&rsquo;s allowed keeps its ratio.</>}
          plan={<>Add up what&rsquo;s allowed and divide by it.</>}
          steps={[
            { do: <>What&rsquo;s allowed.</>, math: r`0.18 + 0.10 = 0.28` },
            { do: <>Divide, and reduce the fraction.</>, math: r`\frac{0.18}{0.28} = \frac{9}{14}, \qquad \frac{0.10}{0.28} = \frac{5}{14}` },
          ]}
          answer={<><M>{r`\tfrac{9}{14}`}</M>, about 64%, for Yes, and <M>{r`\tfrac{5}{14}`}</M>, about 36%, for No.</>}
          check={<>Before, Yes was 1.8 times as likely as No, and 9 : 5 is 1.8 as well.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="0.28, 0.396"
          title="The likeliest word isn't the likeliest text"
          technique="multiply along the way"
          given={<>First word: <em>The</em> 0.56, <em>A</em> 0.44. After &ldquo;The&rdquo;, the best next word has 0.5, after &ldquo;A&rdquo; it has 0.9. How likely is the text that greedy writes, and how likely is the best one?</>}
          read={<>Greedy takes the better first word, whatever comes after it.</>}
          plan={<>Multiply the chances along both ways and compare.</>}
          steps={[
            { do: <>Greedy goes through &ldquo;The&rdquo;.</>, math: r`0.56\cdot 0.5 = 0.28` },
            { do: <>The other way.</>, math: r`0.44\cdot 0.9 = 0.396` },
          ]}
          answer={<>Greedy finds a text with 0.28. The best one has 0.396.</>}
          check={<>The first step cost 0.12, but the second brought back much more. You can only see that if you look one word ahead.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={SAMPLING_PROBLEMS} />

        <Backlinks items={[{ label: "Temperature", href: `${R}/temperature` }, { label: "Beam search", href: "/learn/recurrent-networks/beam-search" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/forcing-a-form", label: "Forcing a form" }} next={{ href: "/learn/large-language-models/following-instructions", label: "Following instructions" }} />
    </article>
  );
}
