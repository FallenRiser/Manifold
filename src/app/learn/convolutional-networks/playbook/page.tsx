import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The convolution playbook — Manifold",
  description:
    "From the question to the working system: is it a picture problem at all, which network, how many pictures, what to test, and what goes wrong after the launch. A checklist, the usual symptoms, and one minute for the interview.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function PlaybookPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>The playbook</>}
        intro={<>A camera, a question, and somebody who says &ldquo;can&rsquo;t we use AI for that?&rdquo; Here&rsquo;s what to do on Monday morning.</>}
      />

      <div className="lesson">
        <h2>Six questions before the first line of code</h2>
        <ol>
          <li><strong>Is it really about pictures?</strong> If the light barrier next to the belt already knows whether a bottle is there, use the light barrier.</li>
          <li><strong>What&rsquo;s the answer?</strong> One label for the picture, a place, or a label for every pixel? This track covers the first. The next one covers the others.</li>
          <li><strong>What does a mistake cost?</strong> And which of the two kinds is worse, the false alarm or the miss?</li>
          <li><strong>How well do people do it?</strong> If two experts disagree in every fifth case, that&rsquo;s your ceiling.</li>
          <li><strong>What will the pictures look like in use?</strong> Same camera, same light, same distance? If not, collect <em>those</em> pictures.</li>
          <li><strong>What&rsquo;s the simplest rival?</strong> A threshold on brightness, the most similar picture, the most frequent class.</li>
        </ol>

        <h2>How many pictures?</h2>
        <Facts
          head={["You have", "Do"]}
          rows={[["1 to 10 of each class", <>a borrowed network as a ruler, and <Link key="a" href={`${R}/few-pictures`} style={link}>the most similar picture</Link></>], ["10 to 1,000", <><Link key="b" href={`${R}/borrowing`} style={link}>borrow</Link>, freeze, new last layer, strong <Link key="c" href={`${R}/bending`} style={link}>bending</Link></>], ["1,000 to 100,000", "borrow and train on, with small steps"], ["more than that, of an unusual kind", "a network of your own from nothing may pay off"]]}
        />

        <h2>Tests that belong to every project</h2>
        <ol>
          <li><strong>Another day, another camera, another place.</strong> A test set from the same source as the training set is flattery.</li>
          <li><strong><Link href={`${R}/where-it-looks`} style={link}>Cover places</Link></strong> in twenty pictures and see what the network leans on.</li>
          <li><strong><Link href={`${R}/where-things-are`} style={link}>Move, turn, darken</Link></strong> your test pictures. How quickly does it get worse?</li>
          <li><strong>Group by group.</strong> Not only the mean. How good is it at night, for small objects, for each camera?</li>
          <li><strong>Pictures of something else.</strong> Show it a shoe. It will name one of your classes. Decide beforehand what should happen when it&rsquo;s unsure.</li>
        </ol>

        <h2>Symptoms and suspects</h2>
        <Facts
          head={["You see", "Look here first"]}
          rows={[
            ["100% after ten minutes", "the same objects in training and test, or a mark that gives the class away"],
            ["fine in the lab, bad on site", "other light, other camera, other size of the objects"],
            ["always the same class", "unbalanced classes, or colours prepared differently from the borrowed network"],
            ["good at large things, blind to small ones", "maps that get too small too early, or a view that’s too large"],
            ["other results in use than in training", "batch norm in the wrong mode, or another way of resizing the pictures"],
            ["it was good in spring and is bad in autumn", "the world has changed. Collect new pictures, label some every month"],
          ]}
        />

        <DecisionPoint
          accent={AQUA}
          question={<>A bakery wants to count six kinds of rolls on a tray by camera. You have two weeks and one tray of each kind. What&rsquo;s your plan?</>}
          options={[
            { label: "Photograph 300 mixed trays on several days, borrow a network, test on trays from the last two days", verdict: "best", response: "Real trays, different light, a test from days the network hasn’t seen. And you’ll notice on day one that counting needs places, not one label for each tray. That’s the next track." },
            { label: "Photograph each tray 500 times and train from nothing", verdict: "miss", response: "3,000 photos of six trays are six examples. It will learn the trays, not the rolls." },
            { label: "Write rules for colour and size by hand", verdict: "close", response: "A good rival, and for rolls on a white tray perhaps even enough. Try it for a day and keep its score for comparison." },
          ]}
        />

        <Callout color={AQUA} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;A convolutional layer slides small windows over the picture and uses the same weights everywhere. That builds in two assumptions: near pixels belong together, and a pattern means the same wherever it is. So it needs few weights and moves its maps along with the picture. Pooling or strides make the maps smaller, so later units see more. Skips make deep stacks trainable. In practice I&rsquo;d take a trained network, replace the last layer, bend the pictures in ways that keep the label, and test on pictures from another source.&rdquo;
          </p>
        </Callout>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>The network has 98% on the test set. The customer asks: &ldquo;So it&rsquo;s wrong twice in a hundred?&rdquo; What do you say?</>,
            options: ["Yes", "On pictures like those in the test, yes. On yours, we’ll know after two weeks on site", "No, it will get better by itself"],
            answer: 1,
            explain: <>A test result is a promise only for pictures from the same source. Say so before the launch, and agree on how you&rsquo;ll measure it afterwards.</>,
          }]}
        />

        <Backlinks items={[{ label: "A training recipe", href: `${R}/recipe` }, { label: "Choosing a metric", href: "/learn/evaluation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/tiny-changes", label: "Tiny changes, wrong answers" }} next={{ href: "/learn/convolutional-networks/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
