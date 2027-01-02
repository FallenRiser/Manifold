import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SixDigitsLab } from "@/components/labs/SixDigitsLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Six digits, one threshold — Manifold",
  description:
    "From digits to codes to costs: 98.3% of digits make 91.2% of codes, and a threshold on the least certain digit sends 31% to a person and cuts the wrong ones to 0.6%. Choosing it by cost, and what a better network is worth in people.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type C = { "digits right": number; "codes right": number; "if mistakes were spread evenly": number; "by certainty": [number, number, number, number | null][] };
const Q = facts.codes as unknown as Record<"desk" | "office", C>;
const at = (k: "desk" | "office", t: number) => Q[k]["by certainty"].find((r) => r[0] === t)!;

export default function SixDigitsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "When to ask a person"]}
        title={<>Six digits, one threshold</>}
        intro={<>A threshold too low sends letters astray. Too high, and people read everything themselves. Somewhere in between, there&rsquo;s a number that somebody has to choose, with reasons.</>}
      />

      <div className="lesson">
        <Letter act={4} page={19}>From how much doubt on should a person look?</Letter>
        <h2>From digits to codes</h2>
        <p>
          500 codes of six digits, by 80 people who haven&rsquo;t been in any test so far. The repaired networks read {share(Q.office["digits right"], 1)} of the digits. And of the codes?
        </p>
        <Facts
          head={["", "Digits right", "Codes completely right", "If mistakes were spread evenly"]}
          nums={[1, 2, 3]}
          rows={[["the first network, all steps right", share(Q.desk["digits right"], 1), share(Q.desk["codes right"], 1), share(Q.desk["if mistakes were spread evenly"], 1)], ["the repaired networks", share(Q.office["digits right"], 1), share(Q.office["codes right"], 1), share(Q.office["if mistakes were spread evenly"], 1)]]}
        />
        <p>
          The last column is the sum from <Link href={`${R}/the-sorting-office`} style={link}>page 2</Link>, to the power of six. In truth, it&rsquo;s a bit better each time, as suspected: mistakes cluster in people with a difficult hand, and then several of them fall on the same letter. Still: nearly one letter in eleven would go astray. For a post office, that&rsquo;s unacceptable.
        </p>

        <h2>The least certain digit decides</h2>
        <p>
          A code is only as good as its weakest place. So take the <strong>smallest</strong> of the six certainties. If it&rsquo;s below the threshold, a person reads the whole code.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>With a threshold of 80%, {share(at("office", 0.8)[2], 1)} of the letters still go to the wrong town, instead of {share(at("office", 0)[2], 1)}. How many codes does a person have to read for that?</>}
          options={["About 5%", "About 30%", "About 70%"]}
          nudge="Locked in. Move the threshold in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Move the threshold up from &ldquo;never&rdquo; and watch the bar. At which point does the red disappear? Then change the price of a letter in the wrong town: where does the best threshold move? After that, take the first day&rsquo;s network and compare the lowest cost.</>}
          insight={<>If a lost letter costs ten times as much as a look, 80% is best: 31% of the codes go to a person, and 60 of 10,000 letters go astray. At thirty times, it moves to 90%, and people read half of the codes. With the first day&rsquo;s network, the cheapest solution at that price is to have people read practically everything, at twice the cost. That&rsquo;s the real value of the hundred drawings: not &ldquo;24 points more&rdquo;, but half of the bill.</>}
        >
          <SixDigitsLab />
        </LabFrame>

        <h2>Who decides?</h2>
        <p>
          Not you alone. The threshold isn&rsquo;t a technical number. It says how much a week&rsquo;s delay is worth compared with three seconds of work. The post office has to answer that. What you can deliver is the <strong>table</strong>:
        </p>
        <Facts
          head={["Threshold", "Read by a person", "Wrong town, of all", "Wrong among those passed on"]}
          nums={[0, 1, 2, 3]}
          rows={Q.office["by certainty"].filter((r) => r[0] <= 0.95).map((r) => [r[0] === 0 ? "none" : share(r[0]), share(r[1]), share(r[2], 1), r[3] === null ? "" : share(r[3], 1)])}
        />
        <p>
          The rows with 0.0% are treacherous. In 500 codes, <em>none</em> was wrong there. That doesn&rsquo;t mean that none ever will be. A rule of thumb for zero hits in n attempts: the true share can be as high as 3/n. With 256 codes passed on at a threshold of 90%, that&rsquo;s still 1.2%. If you want to promise &ldquo;under 1 in 1,000&rdquo;, you have to test at least 3,000 codes.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>After three months, the network has got better, and only half as many letters are wrong at every threshold. What do you do with the threshold?</>,
            options: ["Leave it as it is", "Choose it again. The best point moves, and now more letters can go on without a look", "Raise it, to be safe"],
            answer: 1,
            explain: <>The threshold belongs to the network <em>and</em> to the prices. If one of them changes, work it out again. It&rsquo;s a matter of minutes.</>,
          }]}
        />

        <Redirect>What does a mistake cost in your project, and what does a look by a person cost? Take the ratio of the two. Does today&rsquo;s threshold fit it, or did somebody once think that 0.5 looks nice?</Redirect>
        <RuleStamp page="six-digits" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/not-a-digit", label: "That isn't a digit" }} next={{ href: "/learn/worked-on-my-desk-capstone/new-forms", label: "New forms" }} />
    </article>
  );
}
