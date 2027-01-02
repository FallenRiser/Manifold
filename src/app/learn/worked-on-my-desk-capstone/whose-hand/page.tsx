import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HandwritingLab } from "@/components/labs/HandwritingLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Who writes a 4 like that? — Manifold",
  description:
    "Slicing the errors by digit, by style and by writer: an open 4 is read rightly in 2% of cases, a closed one in 96%. A mean of 73% that hides ways of writing the training data never contained.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type H = { all: number; "by digit": number[]; "by style": Record<string, [number, number]>; "by writer": number[] };
const H_ = facts.hands as unknown as Record<"desk" | "bent" | "office", H>;

export default function WhoseHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Other people’s hands"]}
        title={<>Who writes a 4 like that?</>}
        intro={<>70% isn&rsquo;t a property of the network. It&rsquo;s the mean of people for whom it works well and people for whom it hardly works at all.</>}
      />

      <div className="lesson">
        <Letter act={3} page={13}>Are the mistakes spread evenly, or do they always hit the same people?</Letter>
        <h2>Take the mean apart</h2>
        <p>
          So that we don&rsquo;t keep looking at the same 300 drawings, 60 <strong>new</strong> writers now come in. That&rsquo;s 600 digits. The frozen network, with all steps right, reads {share(H_.desk.all)} of them. Now we sort the mistakes: by digit, by way of writing, by person.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Some people write the 4 closed at the top, some leave it open. The network reads 96% of the closed ones. And of the open ones?</>}
          options={["Also about 90%", "About half", "Practically none"]}
          nudge="Locked in. Sort by “how it’s written” in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Sort by digit first: which two or three drag the mean down? Then by how it&rsquo;s written: which style is behind it? And finally by writer: how large is the difference between the best and the worst person?</>}
          insight={<>Of 33 open 4s, the network reads 2%. Not &ldquo;worse&rdquo;, but none. And a 1 with hook and foot is right in a third of the cases, a plain stroke always. So the network hasn&rsquo;t learned &ldquo;4&rdquo; and &ldquo;1&rdquo;. It has learned how 13 people wrote them in the 1990s.</>}
        >
          <HandwritingLab only="desk" />
        </LabFrame>

        <h2>This is a different kind of fault</h2>
        <p>
          Act 2 was about the <strong>door</strong>: the same digit came in with different numbers. That could be repaired completely, because there was a right answer, the recipe. Here, the numbers are right. It&rsquo;s the <strong>people</strong> who are different. No recipe turns an open 4 into a closed one.
        </p>
        <Facts
          head={["", "The door", "The people"]}
          rows={[["what’s different", "how the numbers are made", "what gets written"], ["you notice", "nearly everything goes wrong, always the same answers", "some kinds go wrong completely, others not at all"], ["remedy", "repair the steps", "show the network what it doesn’t know"], ["new training?", "no", "yes"]]}
        />

        <h2>For whom does it work?</h2>
        <p>
          Of the 60 people, two get all of their digits read. For the one at the other end, it&rsquo;s only 4 of 10. For them, this machine is <strong>useless</strong>, and they get their letters a week late, every time, just because they learned to write in another school. A mean of {share(H_.desk.all)} doesn&rsquo;t say that.
        </p>
        <p>
          That&rsquo;s more than a technical detail. If a face recognition works for some and not for others, or a language model understands one dialect and not the next one, then it&rsquo;s this same table. So always ask: who isn&rsquo;t in the training data?
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In the city where the machine is installed, 80% of the people write their 4 open. In your test, it was 55%. What follows?</>,
            options: ["Nothing, the network stays the same", "The score there will be worse than in your test, and you can work out roughly how much from the table by style", "The test was wrong"],
            answer: 1,
            explain: <>Weigh the rows of the table with the shares that you expect there. That&rsquo;s only possible because you&rsquo;ve split the mean. With a single number, you&rsquo;d have been surprised once more.</>,
          }]}
        />

        <Redirect>Which groups are hidden in your mean? Sort your mistakes by three columns that you haven&rsquo;t looked at so far. Look at the worst group, not at the mean.</Redirect>
        <RuleStamp page="whose-hand" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/one-function", label: "One function for both" }} next={{ href: "/learn/worked-on-my-desk-capstone/bend-or-collect", label: "Bend, or collect?" }} />
    </article>
  );
}
