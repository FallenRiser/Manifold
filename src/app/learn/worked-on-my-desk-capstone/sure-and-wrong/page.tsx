import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Sure, and wrong — Manifold",
  description:
    "Calibration on and off the desk: 93% sure and 93% right on known input, 84% sure and 70% right on new handwriting with the same weights. Why confidence is only worth something where it was checked.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type B = { right: number; "how sure": number; bins: [number, number, number, number | null][]; "sure over 90 and wrong": number };
const S = facts.sure as unknown as Record<string, B>;
const NAMES = [["desk", "digits from the desk"], ["first day", "drawings on the first morning"], ["prepared", "drawings, all steps right"], ["repaired", "drawings, repaired network"]] as const;

export default function SureAndWrongPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "When to ask a person"]}
        title={<>Sure, and wrong</>}
        intro={<>The network gives a chance with every answer. 94% sure, it says. May you believe that?</>}
      />

      <div className="lesson">
        <Letter act={4} page={17}>When it says 90%, is it right in 90 of 100 cases?</Letter>
        <h2>A promise with every answer</h2>
        <p>
          For sorting, a digit alone isn&rsquo;t enough. The machine has to know when it had <strong>better say nothing</strong>. The network does give ten chances, and the largest one is something like its certainty. If that&rsquo;s honest, it solves half of our problem.
        </p>
        <p>
          Checking it is simple. Collect all the cases in which it said &ldquo;between 80 and 90%&rdquo;. Of those, about 85% should be right. That&rsquo;s called <em>calibration</em>, and you know it from <Link href="/learn/evaluation" style={link}>evaluation</Link>.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>On the desk, the network is right 93% of the time and says it&rsquo;s 93% sure on average. Perfect. How is it with the drawings, once all the steps are right (70% right)?</>}
          options={["It notices that it’s harder, and says about 70%", "It says 84%, so it’s far too sure", "It says 93% as always"]}
          nudge="Locked in. The first table compares the two."
        />

        <Facts
          head={["", "Right", "How sure on average", "Difference"]}
          nums={[1, 2, 3]}
          rows={NAMES.map(([k, n]) => [n, share(S[k].right), share(S[k]["how sure"]), `${Math.round((S[k]["how sure"] - S[k].right) * 100)} points`.replace("-", "−")])}
        />
        <p>
          The first and the last row are honest. The third isn&rsquo;t: 14 points too sure. <strong>The weights are the same as in the first row.</strong> So certainty isn&rsquo;t a property of the network. It&rsquo;s a property of the network <em>together with its input</em>. It was honest on what it knew.
        </p>

        <h2>Bin by bin</h2>
        <Facts
          head={["It says", ...NAMES.map(([, n]) => n)]}
          nums={[1, 2, 3, 4]}
          rows={S.desk.bins.map((b, i) => [i === 0 ? "under 50%" : `${Math.round(b[0] * 100)} to ${Math.round(b[1] * 100)}%`, ...NAMES.map(([k]) => (S[k].bins[i][3] === null ? "never" : share(S[k].bins[i][3]!)))])}
        />
        <p>
          Read along the row &ldquo;80 to 90%&rdquo;. On the first morning, it was right in {share(S["first day"].bins[4][3]!)} of the cases there, and with all steps right, in {share(S.prepared.bins[4][3]!)}. Only after the network had learned the new handwriting did it reach {share(S.repaired.bins[4][3]!)}. So a threshold of 80% that you&rsquo;d set on the desk would have been worthless in the office.
        </p>

        <h2>The expensive corner</h2>
        <p>
          Worst of all are the answers in which it&rsquo;s <strong>over 90% sure and wrong</strong>. No threshold catches them. On the desk, that&rsquo;s {share(S.desk["sure over 90 and wrong"], 1)} of all digits, with the new handwriting {share(S.prepared["sure over 90 and wrong"], 1)}, and after the repair {share(S.repaired["sure over 90 and wrong"], 1)}. That&rsquo;s the number that decides about letters in the wrong town.
        </p>

        <h2>Can&rsquo;t you just turn it down?</h2>
        <p>
          Yes, there&rsquo;s <em>temperature scaling</em>: divide all raw scores by a number, for example 1.5, and the network talks more modestly. The number is chosen on labelled examples. That works well, for input of the <strong>same kind</strong> as those examples. For the next new kind, it&rsquo;s wrong again. So no trick replaces checking on the real door.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A supplier writes: &ldquo;Our model is perfectly calibrated.&rdquo; What do you ask back?</>,
            options: ["With which method", "On whose data", "To how many decimal places"],
            answer: 1,
            explain: <>On their own data, probably. On yours, nobody has checked it yet. Two hundred labelled cases from your own door settle the matter.</>,
          }]}
        />

        <Redirect>Is there a threshold in your project, &ldquo;accept from 80% on&rdquo;? On which data was it set? Does today&rsquo;s input still look like that?</Redirect>
        <RuleStamp page="sure-and-wrong" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/your-own-hand", label: "Your own hand" }} next={{ href: "/learn/worked-on-my-desk-capstone/not-a-digit", label: "That isn't a digit" }} />
    </article>
  );
}
