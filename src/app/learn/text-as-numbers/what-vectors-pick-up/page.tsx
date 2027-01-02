import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { LeaningWordsLab } from "@/components/labs/LeaningWordsLab";

export const metadata = {
  title: "What vectors pick up from us — Manifold",
  description:
    "Word vectors learn from what people write, and people write about judges and nurses in different ways. Which jobs stand nearer to he and which to she in 18,000 forum messages, why that's a fact about the texts, and what to do before you build on it.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const V = facts.vectors;
const [HE, SHE] = V.he_she;

export default function PickUpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>What vectors pick up from us</>}
        intro={<>Nobody told the vectors what a judge is, or a teacher. They learned it from how people write. So they also learned everything else that&rsquo;s in the way people write.</>}
      />

      <div className="lesson">
        <h2>The vectors are a mirror</h2>
        <p>
          <em>Coffee</em> stands near <em>tea</em>, because people use the two alike. By the same method, the name of a job stands nearer to <em>he</em> or to <em>she</em>, depending on how people talk about it. The method can&rsquo;t tell which of these regularities you want and which you don&rsquo;t. For the method, they&rsquo;re all the same: words
          with neighbours.
        </p>
        <p>
          You can measure it. Take the average vector of <em>she, her, woman, mother, wife</em> and that of <em>he, him, his, man, father</em>. Then see which of the two a job is closer to.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>In our {big(V.posts)} forum messages from the 1990s, the word <em>he</em> comes up {big(HE)} times. How often does <em>she</em> come up?</>}
          options={["About as often", "About half as often", "About a sixth as often"]}
          nudge="Locked in. The answer is right below the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Guess for all six jobs which way they lean in these messages, and then look. Which one surprised you most? Before you read on, think of a reason in the <em>texts</em> that could explain it.</>}
          insight={<><em>Judge</em> and <em>player</em> lean clearly towards <em>he</em>, and <em>doctor</em> leans towards <em>she</em>, more than any other job in the list. That&rsquo;s not because most doctors in the messages are women. People there write &ldquo;my wife went to the doctor, and she&hellip;&rdquo;. The vector only knows that the two words stood close together.</>}
        >
          <LeaningWordsLab />
        </LabFrame>

        <h2>Read it carefully</h2>
        <p>
          <em>She</em> comes up {big(SHE)} times, a sixth as often as <em>he</em>. Whatever these vectors know about women, they know from far fewer sentences, written in computer and sports forums of the nineties.
        </p>
        <p>
          So the lean of a word says something about <em>this collection of texts</em>. It doesn&rsquo;t say how many judges are women. And as <em>doctor</em> shows, it can even point in a direction that nobody would have expected. If you explain such a number, look at the sentences behind it first.
        </p>

        <h2>When does it do harm?</h2>
        <p>
          In a tool that sorts messages by forum, hardly ever. But suppose you use the vectors to compare applications with a job advert. If the word <em>player</em>, <em>captain</em> or <em>judge</em> pulls a text towards <em>he</em>, then an application with a women&rsquo;s football club in it can end up a little further away from the advert. Nobody wrote such
          a rule. Nobody will notice it either, unless somebody checks.
        </p>

        <DecisionPoint
          accent={BLUE}
          question={<>You&rsquo;re asked to build a tool that ranks applications by how well they fit an advert, with word vectors. What do you do first?</>}
          options={[
            { label: "Remove the direction from he to she from all vectors", verdict: "close", response: <>That has been tried, and it helps a little with the measurement. But the information sits in many other words as well: names of clubs, hobbies, schools. The ranking can stay unfair while your number says that everything is fine.</> },
            { label: "Change the names and pronouns in real applications, and compare the ranks", verdict: "best", response: <>This tests what matters, the <em>result</em>, and not the inside of the model. If the rank changes when only the name changes, you have a problem that you can show to anybody. Do it before the tool is used, and again regularly. And ask whether this decision should be made by such a tool at all.</> },
            { label: "Nothing, the vectors were learned without any opinion", verdict: "miss", response: <>That&rsquo;s exactly the problem. They were learned from people, and they repeat what people do. &ldquo;The computer decided&rdquo; only makes it harder to complain.</> },
          ]}
        />

        <Callout color={BLUE} title="It doesn't stop with word vectors">
          <p style={{ marginBottom: 0 }}>
            Everything that learns from text without labels picks up habits in the same way, large language models included. The better a model captures how people write, the better it also captures what we&rsquo;d rather not repeat. In a mirror, you see it more easily than in ten million documents. That&rsquo;s one good thing about it.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/borrowing-vectors", label: "Borrowing vectors" }} next={{ href: "/learn/text-as-numbers/choosing", label: "Choosing a representation" }} />
    </article>
  );
}
