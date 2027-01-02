import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Where would you look? — Manifold",
  description:
    "A diagnosis before the repair: five suspects for a model that fails on the first day, what each one would look like, what it costs to check, and why retraining comes last.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function WhereWouldYouLookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>Where would you look?</>}
        intro={<>It&rsquo;s eleven in the morning, the letters are piling up, and three colleagues have three ideas. You can only follow one at a time.</>}
      />

      <div className="lesson">
        <Letter act={2} page={7}>93% on the desk, 20% at the post office. What do you check first?</Letter>
        <h2>Three colleagues</h2>
        <ul>
          <li>The first one says: &ldquo;The network is too small. Let&rsquo;s take three layers.&rdquo;</li>
          <li>The second one: &ldquo;It&rsquo;s learned by heart. More dropout!&rdquo;</li>
          <li>The third one: &ldquo;We need more data. 1,198 digits are a joke.&rdquo;</li>
        </ul>
        <p>All three may be right in general. But all three want to start with the most expensive thing, a new training. And none of them has looked at what the network was given this morning.</p>

        <DecisionPoint
          accent={CORAL}
          question={<>You have twenty minutes before the boss comes by. What do you do?</>}
          options={[
            { label: "Start a training with three layers", verdict: "miss", response: "If the input is wrong, a larger network will be wrong as well, only more slowly. After twenty minutes, you know nothing new." },
            { label: "Print the 64 numbers of one drawing next to those of one digit from the desk", verdict: "best", response: "One line of code. If the two look different, you’ve found the trail. If they look the same, you’ve ruled out the most frequent cause, and that’s worth just as much. When something works on the desk and not in use, the input is the first suspect." },
            { label: "Collect 10,000 new digits", verdict: "miss", response: "That takes weeks. And if they come through the same broken door, you’ll have 10,000 broken digits." },
          ]}
        />

        <h2>The suspects</h2>
        <Facts
          head={["Suspect", "Then you’d see", "Cost of checking"]}
          rows={[
            ["The input arrives in another form", "the numbers look different; the network keeps giving the same answers", "a minute"],
            ["Wrong weights loaded, or none at all", "it also fails on digits from the desk, if they go through the same program", "a minute"],
            ["The labels of the new test are wrong", "it gives sensible answers that don’t match the list", "five minutes, by eye"],
            ["The people write differently", "some digits go well, others badly; which ones depends on the style", "an hour"],
            ["The network is too weak", "it’s already bad on the desk", "checked long ago"],
          ]}
        />
        <p>
          Read the middle column with this morning in mind. &ldquo;Keeps giving the same answers&rdquo;: 4, 4, 1, 4, 7. That points to the first row. The last one has already been ruled out: on the desk, it was good.
        </p>

        <h2>One check for two suspects</h2>
        <p>
          There&rsquo;s a trick that separates the first two rows in a minute. Take a digit <strong>from the desk</strong>, one whose answer you know, and send it through the post office&rsquo;s program. If the right answer comes out, the weights are in order, and it&rsquo;s about how <em>new</em> digits are prepared. Here, the right answer comes out. So the weights are fine.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>What do you expect if you lay the 64 numbers of a fresh drawing next to those of a digit from the desk?</>}
          options={["They’ll look nearly the same", "The drawing will be much emptier", "The drawing will have negative numbers"]}
          nudge="Locked in. The next page prints them."
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A model for spam works in the test and lets everything through in use. In the log, you see that it gives 0.03 to <em>every</em> mail. Which suspect is first?</>,
            options: ["The spammers have changed their wording", "The text doesn’t arrive: perhaps it gets an empty string or the wrong field", "The threshold is too high"],
            answer: 1,
            explain: <>The same number for every mail means that the model sees the same thing every time. New wording would give different numbers for different mails.</>,
          }]}
        />

        <Redirect>Write down five suspects for the last fault you had to look for, each with what you&rsquo;d see and what the check would cost. Did you begin with the cheapest one?</Redirect>
        <RuleStamp page="where-would-you-look" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/three-hundred-drawings", label: "Three hundred drawings" }} next={{ href: "/learn/worked-on-my-desk-capstone/what-it-sees", label: "See what it sees" }} />
    </article>
  );
}
