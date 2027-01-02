import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Pigeonholes, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Three hundred drawings — Manifold",
  description:
    "Building a second test set from the real input: 30 simulated writers, ten digits each, on an empty field. The frozen network gets 20% of them right, and it always gives the same few answers.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }> & { "how sure on the desk": number };

export default function ThreeHundredPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>Three hundred drawings</>}
        intro={<>Before we repair anything, we need a second test: one that comes in through the real door.</>}
      />

      <div className="lesson">
        <Letter act={2} page={6}>What would we have seen if we&rsquo;d tested with fresh digits just once before the handover?</Letter>
        <h2>A test through the real door</h2>
        <p>
          The desk&rsquo;s test has a mistake that it can&rsquo;t show by itself: its digits came through the same door as those for training. So we need digits that are made in the way they&rsquo;ll be made at the post office. Somebody writes in an empty field, and the program gets the field.
        </p>
        <p>
          I let 30 made-up people write each digit once. Each has their own slant, their own size, a thicker or thinner pen, and their own way of writing a 1, a 4 and a 7. The digit lies roughly in the middle of a field of 160 by 160 pixels. Nothing about it is meant to be nasty. This is what perfectly ordinary digits look like.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The network needs 8 by 8 numbers. The field has 160 by 160. What would most people do?</>}
          options={["Make the picture smaller, until it’s 8 by 8", "Ask somebody how the training digits were made", "Train a new network for 160 by 160"]}
          nudge="Locked in. The first option takes one line, and that’s why it’s what usually happens."
        />

        <h2>What usually happens</h2>
        <p>One line, <code>resize(8, 8)</code>. Each block of 20 by 20 pixels becomes its mean. No error, no warning, the shape fits. And then:</p>
        <Facts
          head={["The frozen network, five starts", "Right", "How sure it says it is"]}
          nums={[1, 2]}
          rows={[["digits from the desk, new writers", share(F.desk.mean), share(F["how sure on the desk"])], ["300 drawings, squeezed to 8 by 8", share(F["the whole canvas"].mean), share(F["the whole canvas"]["how sure"])]]}
        />
        <Pigeonholes n={F["the whole canvas"].says} hot={4} title="What the five networks said to the 300 drawings. 150 per pigeonhole would be right." />
        <p>
          Two things strike you. First: it isn&rsquo;t a bit worse, it&rsquo;s <strong>broken</strong>. Second: the mistakes aren&rsquo;t spread out. It says 4 or 1 in {Math.round(((F["the whole canvas"].says[1] + F["the whole canvas"].says[4]) / 1500) * 100)}% of all cases. If a machine always gives the same answer, that&rsquo;s nearly always a sign that its input always looks the same to it.
        </p>

        <h2>The cheapest hour of the project</h2>
        <p>
          These 300 drawings could have been made <strong>before</strong> the handover. In real life, thirty would have been enough: go to the post office with a pad and ask three people. A difference between 93% and 20% shows after ten digits. This hour would have saved the whole first day.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You test on 10 digits from the real door, and 2 are right. The desk says 93%. Could that be bad luck?</>,
            options: ["Yes, 10 digits are far too few to say anything", "Practically not: with 93% it would be about 1 in 40 million", "You’d need at least 1,000"],
            answer: 1,
            explain: <>For at most 2 hits out of 10 at a hit rate of 0.93, the <Link href="/learn/math-foundations/binomial" style={link}>binomial distribution</Link> gives about 2 &middot; 10<sup>&minus;8</sup>. Large faults need only small tests. Large tests are for small differences.</>,
          }]}
        />

        <Redirect>What&rsquo;s the real door of your project? A camera, a form, another team&rsquo;s table? Take ten cases that really came in through it. How long does that take? It&rsquo;s nearly always less than an hour.</Redirect>
        <RuleStamp page="three-hundred-drawings" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-network", label: "The network on the desk" }} next={{ href: "/learn/worked-on-my-desk-capstone/where-would-you-look", label: "Where would you look?" }} />
    </article>
  );
}
