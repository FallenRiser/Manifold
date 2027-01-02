import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PhotoStepsLab } from "@/components/labs/PhotoStepsLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Near: photos of digits — Manifold",
  description:
    "The transfer test: the same digits as phone photos with a shadow, grey paper and noise. One global threshold gives 11%, a threshold per photo no better, comparing each place with its surroundings 23%, and removing specks 96%.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.camera as unknown as Record<string, number>;

export default function PhotosPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Somewhere else"]}
        title={<>Near: photos of digits</>}
        intro={<>The new branch has no scanner. It has a phone. Same digits, same people, same network. A new door.</>}
      />

      <div className="lesson">
        <Letter act={6} page={22}>What of all this do you have to do again, and what may you keep?</Letter>
        <h2>You go first</h2>
        <p>
          Before you read on: you have the repaired network, the function <code>prepare()</code>, and 300 photos. The paper is greyish, the pencil faint. From one side, a shadow falls across the picture. The camera adds noise. What do you do first? Write down your plan, three lines are enough.
        </p>
        <p>
          (I&rsquo;ve made these photos from the 300 drawings: a random shadow, 30 to 50% contrast, a bit of noise on every pixel. That way, we know exactly what&rsquo;s written on them.)
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>First attempt: whatever is darker than medium grey is ink, then <code>prepare()</code>, then the network. How many of the photos are read rightly?</>}
          options={["About 90%", "About 50%", "About 10%"]}
          nudge="Locked in. The lab shows what then counts as ink."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Go through the four ways, always looking at the middle picture first: is that the digit? For the third way, look very closely for single points far away from it. Why do so few of them ruin everything?</>}
          insight={<>The third way looks practically perfect, and still only 23% are read. Because of a handful of specks: the crop reaches out to the outermost one. You see a digit with some dust. The network gets a tiny digit somewhere in the middle. That&rsquo;s page 9 once more, and the dust on the scanner&rsquo;s glass.</>}
        >
          <PhotoStepsLab />
        </LabFrame>

        <Facts
          head={["Which pixels are ink?", "Right, 300 photos"]}
          nums={[1]}
          rows={["one threshold for all photos", "one for each photo", "one for each place", "one for each place, specks removed", "drawn directly"].map((k) => [k === "drawn directly" ? "for comparison: without a camera" : k, share(Q[k])])}
        />

        <h2>What could be kept, what couldn&rsquo;t</h2>
        <Facts
          head={["Kept", "New"]}
          rows={[
            ["the network, down to the last weight", "a step that turns grey into ink"],
            ["prepare(), unchanged", "a step that removes specks"],
            ["the order of searching: look at the input first", "a new test set, 300 photos through this door"],
            ["the guard, the threshold, the evening numbers", "all three have to be measured again before anybody relies on them"],
          ]}
        />
        <p>
          The tempting mistake would have been to train a new network on photos. It might even have worked, with some thousand labelled ones. Here, it took two steps and no label at all.
        </p>

        <h2>Compare it with your plan</h2>
        <p>
          Did it begin with &ldquo;look at what the network gets&rdquo;? Then you&rsquo;ve taken the most important thing from this capstone with you. Did it begin with &ldquo;fine-tune&rdquo;? Then read page 7 again. That&rsquo;s no reproach: it&rsquo;s what nearly everybody writes.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In the third way, each place is compared with the mean of its surroundings. What happens on a piece of paper with nothing on it?</>,
            options: ["Nothing at all", "The noise lies above and below the mean in turn. Without a margin (here 0.08), half of the paper would become ink", "The paper gets black"],
            answer: 1,
            explain: <>That&rsquo;s what the margin is for: only what&rsquo;s <em>clearly</em> darker than its surroundings counts. Too small a margin gives specks, too large a one loses the faint pencil.</>,
          }]}
        />

        <Redirect>Which second door is waiting for your project? Another camera, another country, another department? Take ten examples from there, today, before anybody promises something.</Redirect>
        <RuleStamp page="photos" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-handover", label: "The handover" }} next={{ href: "/learn/worked-on-my-desk-capstone/no-pictures", label: "Far: no pictures at all" }} />
    </article>
  );
}
