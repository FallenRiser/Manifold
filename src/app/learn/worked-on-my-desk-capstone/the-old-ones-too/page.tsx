import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TwoTestsLab } from "@/components/labs/TwoTestsLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Don't forget the old ones — Manifold",
  description:
    "Catastrophic forgetting in small: training on the new drawings alone gives 97% in the office and 55% on the desk, continuing the training costs nine points, mixing old and new costs nothing.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type T = { mean: number; starts: number[] };
const Q = facts.repair as unknown as Record<string, { office: T; desk: T }>;

export default function OldOnesTooPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Other people’s hands"]}
        title={<>Don&rsquo;t forget the old ones</>}
        intro={<>The new network reads 96% in the office. Before you celebrate, ask it something it could do yesterday.</>}
      />

      <div className="lesson">
        <Letter act={3} page={15}>Has it learned something, or swapped something?</Letter>
        <h2>Three ways to get 100 drawings in</h2>
        <ol>
          <li><strong>Only the new ones.</strong> Start over, with the 100 drawings alone. &ldquo;The old ones aren&rsquo;t our customers anyway.&rdquo;</li>
          <li><strong>Go on training.</strong> Take the finished network and give it 40 more rounds on the 100 drawings. That takes a second.</li>
          <li><strong>Old and new together.</strong> Start over with all the desk&rsquo;s digits and the drawings, each drawing six times, so that they carry weight.</li>
        </ol>

        <PredictPrompt
          accent={CORAL}
          prompt={<>All three get between 95 and 97% in the office. How do they do on the <em>old</em> digits from the desk?</>}
          options={["All three as before, at about 92%", "The first two lose a lot, the third one nothing", "All three lose the same"]}
          nudge="Locked in. The lab shows both tests side by side."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Click through the recipes and watch the lower bar. Which one looks best if you see only the upper bar? Which one would you put into use?</>}
          insight={<>If you only look at the office, &ldquo;only the 100 drawings&rdquo; wins with 97%. On the desk&rsquo;s digits, it falls from 93 to 55%. It has learned ten people, and nothing else. Mixing old and new gives 96% and loses nothing.</>}
        >
          <TwoTestsLab />
        </LabFrame>

        <Facts
          head={["", "Office", "Desk"]}
          nums={[1, 2]}
          rows={(["as it was", "only the 100 drawings", "trained on with the 100 drawings", "not bent, and 100 drawings"] as const).map((k) => [({ "as it was": "before", "only the 100 drawings": "only the new ones", "trained on with the 100 drawings": "gone on training with the new ones", "not bent, and 100 drawings": "old and new together" })[k], share(Q[k].office.mean), share(Q[k].desk.mean)])}
        />

        <h2>Why it forgets</h2>
        <p>
          A network has no drawer in which the old lies safely. Everything it can do is in the <strong>same weights</strong>. If you train on new examples only, the loss says nothing about the old ones, and so the weights go wherever the new ones want them. In the literature, it&rsquo;s called <em>catastrophic forgetting</em>. With large language models, the same happens during <Link href="/learn/large-language-models/fine-tuning" style={link}>fine-tuning</Link>.
        </p>
        <p>The simplest remedy is the oldest one: <strong>show it the old examples again and again.</strong> If you may not keep them, for reasons of data protection for example, there are others: change only a few weights, or stay close to the old ones.</p>

        <h2>Do the old ones still matter?</h2>
        <p>
          A fair question. The machine stands in the post office, not in the 1990s. But the desk&rsquo;s digits stand for something: people who write differently from the ten we&rsquo;ve asked. Tomorrow, one of them will come in. A network that has lost breadth will be surprised by the next kind of new, just as it was on the first day.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You retrain every month on last month&rsquo;s data. After a year, the network can&rsquo;t cope with Christmas cards any more. Why?</>,
            options: ["The network has got too old", "Christmas cards only occur in December. In each of the following months, they were forgotten a little more", "Too few weights"],
            answer: 1,
            explain: <>Keep a fixed collection with some of everything that has ever mattered, mix it in at every training, and test on it. It needn&rsquo;t be large.</>,
          }]}
        />

        <Redirect>Which test set of your project mustn&rsquo;t get worse, whatever you improve? If there isn&rsquo;t one, start it today, with the ten cases that were hardest so far.</Redirect>
        <RuleStamp page="the-old-ones-too" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/bend-or-collect", label: "Bend, or collect?" }} next={{ href: "/learn/worked-on-my-desk-capstone/your-own-hand", label: "Your own hand" }} />
    </article>
  );
}
