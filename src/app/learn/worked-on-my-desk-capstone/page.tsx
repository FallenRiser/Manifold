import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FirstDayLab } from "@/components/labs/FirstDayLab";
import { Letter, Pigeonholes, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "The first day — Manifold",
  description:
    "A capstone on the most common way a working model fails: 93% right on the desk, 20% on the first day. Draw a digit yourself, watch the network fail, and find out in 24 pages why it wasn't the network.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }>;

export default function DeskCapstonePage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The job"]}
        title={<>The first day</>}
        intro={<>For weeks, a network has been reading digits on your desk, and reading them well. This morning, it moved to the post office. By noon, the phone rings.</>}
      />

      <div className="lesson">
        <Letter act={1} page={1}>It read 93 of 100 digits rightly. Why does it now say that your 7 is a 1?</Letter>
        <h2>Two rooms, one network</h2>
        <p>
          A post office wants its machines to read handwritten codes. You&rsquo;ve trained a small neural network, 64 inputs, 64 units, 10 outputs. You were careful. You tested it on digits by people it had never seen, and it got {share(F.desk.mean)} right. Everybody was pleased.
        </p>
        <p>Then came the first real letters. Try it yourself. On the left is the desk, on the right the post office. The same network, the same weights:</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>On its first day, the network reads {F["the whole canvas"] ? 300 : 300} freshly written digits. How many does it get right?</>}
          options={["About 270, as on the desk", "About 200", "About 60"]}
          nudge="Locked in. Now write a few digits of your own in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>First click through some digits from the desk. Then write a 7, a 4 and a 3 on the right. Try them small, large, in the corner. Is there a digit that it likes to answer, whatever you write?</>}
          insight={<>Hardly anything you write gets read. And it isn&rsquo;t that the network wobbles: it nearly always says 4, 1 or 7. The weights are the same on both sides. So whatever is wrong, it happened before the first weight was touched.</>}
        >
          <FirstDayLab />
        </LabFrame>

        <Pigeonholes n={F["the whole canvas"].says} hot={4} title="Where the network put 1,500 readings of 300 drawings, 30 of each digit. Every pigeonhole should hold 150." />
        <p>
          {share(F["the whole canvas"].mean)} right. By rolling dice, it would be 10%. Look at the pigeonholes: 4 and 1 are overflowing, and nobody ever gets a 5.
        </p>

        <h2>What this capstone is about</h2>
        <p>
          In books, the story ends with the test score. In real life, that&rsquo;s where it begins. This is the most common way for a model that works to fail, and the reason is nearly always the same: <strong>the numbers that arrive on the first day aren&rsquo;t made in the same way as the numbers it has learned from.</strong>
        </p>
        <p>You&rsquo;ll repair it, in this order:</p>
        <Facts
          head={["Act", "The question", "Read rightly at the end"]}
          nums={[2]}
          rows={[
            ["1. The job", "What does the score on the desk really promise?", share(F.desk.mean) + " on the desk"],
            ["2. The first day", "What does the network actually get to see?", share(F["and the ink matched"].mean)],
            ["3. Other people’s hands", "Who writes a 4 like that?", "98%"],
            ["4. When to ask a person", "And when it doesn’t know?", "wrong town: under 1 letter in 100"],
            ["5. After the first week", "What if they print new forms tomorrow?", ""],
            ["6. Somewhere else", "Photos, and a hospital without any pictures", ""],
          ]}
        />

        <h2>What&rsquo;s real here, and what isn&rsquo;t</h2>
        <p>
          The digits on the desk are real: 1,797 of them, written by people in the 1990s. The {300} drawings of the first day come from a <strong>simulated pen</strong> of mine, with 30 made-up writers who each have their own slant, size and habits. I had to make them up, because no real drawings lay ready here. But there&rsquo;s one hand that nobody has simulated, and that&rsquo;s yours. Everything you write in the labs is read by the real networks, right here in your browser. On <Link href={`${R}/your-own-hand`} style={link}>page 16</Link>, you&rsquo;ll collect a test set of your own.
        </p>

        <Redirect>Think of the last model you were proud of. Which score did you show people? And what would have had to happen between the test data and that score for it to be worthless on the first day?</Redirect>
        <RuleStamp page="" />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs", label: "Networks on graphs" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-sorting-office", label: "How a letter finds its town" }} />
    </article>
  );
}
