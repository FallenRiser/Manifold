import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "How a letter finds its town — Manifold",
  description:
    "Frame the job before the model: how six-digit codes route mail, what one wrong digit costs, why a digit score has to be raised to the sixth power, and what the machine should do when it isn't sure.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.codes as unknown as Record<string, { "digits right": number; "codes right": number; "if mistakes were spread evenly": number }>;
const codePower = `print("digits right   all six right   letters in the wrong town, of 10,000 a day")
for p in [0.90, 0.95, 0.98, 0.99, 0.995, 0.999]:
    print(f"{p:11.1%}   {p ** 6:13.1%}   {round(10_000 * (1 - p ** 6)):10,}")`;
const outPower = `digits right   all six right   letters in the wrong town, of 10,000 a day
      90.0%           53.1%        4,686
      95.0%           73.5%        2,649
      98.0%           88.6%        1,142
      99.0%           94.1%          585
      99.5%           97.0%          296
      99.9%           99.4%           60`;

export default function SortingOfficePage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The job"]}
        title={<>How a letter finds its town</>}
        intro={<>Before you improve a machine, stand next to it for a morning. Who feeds it? Who catches its mistakes? And what does it cost if nobody does?</>}
      />

      <div className="lesson">
        <Letter act={1} page={2}>What happens to a letter if one digit out of six is wrong?</Letter>
        <h2>Six digits</h2>
        <p>
          A postal code in India has six digits. The first one gives the region, the first three together the sorting district, and the last three the post office. The machine photographs the envelope, cuts out the six digits, and reads them one by one. Then the letter drops into a pigeonhole and gets on a lorry.
        </p>
        <p>
          Nobody looks at it again until it arrives. If the machine reads a 1 instead of a 7 in the first place, the letter travels to the other end of the country. There, somebody notices it, puts it back, and it returns. That&rsquo;s a week, two extra journeys, and an angry sender.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The network reads 98% of single digits rightly. How many <em>codes</em> of six digits are completely right?</>}
          options={["98%", "About 94%", "About 89%"]}
          nudge="Locked in. The cell works it out."
        />

        <CodeBlock setup={""} fromScratch={codePower} />
        <CodeOutput>{outPower}</CodeOutput>
        <p>
          <strong>All six</strong> have to be right, so you multiply six times: <M>{"0.98^6 = 0.886"}</M>. A score that sounds excellent sends more than a thousand letters a day to the wrong town. (If mistakes cluster in people who write badly, it&rsquo;s a bit better than this sum, since several mistakes then fall on the same letter. You&rsquo;ll <Link href={`${R}/six-digits`} style={link}>measure that later</Link>.)
        </p>

        <h2>The machine may also say nothing</h2>
        <p>
          Every sorting office has a table with people. Whatever the machine can&rsquo;t read lands there. A person needs about three seconds. So the machine has <strong>three</strong> ways out, not two:
        </p>
        <Facts
          head={["What happens", "What it costs, roughly", "Who notices"]}
          rows={[["read rightly", "nothing", "nobody"], ["passed on to a person", "three seconds", "the person at the table"], ["read wrongly", "two journeys, a week, an angry sender", "nobody, until somebody complains"]]}
        />
        <p>
          The third row is the dangerous one, and not only because of the price. The mistake is <strong>silent</strong>. If the machine suddenly reads twice as badly from Monday on, no lamp goes on anywhere.
        </p>

        <h2>So what do we want?</h2>
        <ul>
          <li><strong>Not</strong> &ldquo;as many digits right as possible&rdquo;, but: as few letters as possible in the wrong town, at a bearable number of looks by people.</li>
          <li>It has to work for people the network has never met. New ones write every day.</li>
          <li>We have to notice on the same day if something breaks.</li>
        </ul>
        <p>Keep these three sentences. In act 4 and 5, we&rsquo;ll come back to each of them.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The office handles 10,000 letters a day. The boss wants at most 50 in the wrong town, and people can take over at most 3,000. Which number do you need first?</>,
            options: ["The share of digits read rightly", "For each threshold: how many codes go to a person, and how many of the rest are wrong", "The loss on the test set"],
            answer: 1,
            explain: <>The wish has two sides, and a single score can&rsquo;t express them. You need the whole curve, and then you look for a point on it that satisfies both.</>,
          }]}
        />

        <Redirect>What are the three ways out in your project: right, wrong, and &ldquo;a person should look at it&rdquo;? Who notices each of them, and when? If you can&rsquo;t answer the last question for the middle row, start there.</Redirect>
        <RuleStamp page="the-sorting-office" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone", label: "The first day" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-label-on-the-box", label: "The label on the box" }} />
    </article>
  );
}
