import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BendDigitsLab } from "@/components/labs/BendDigitsLab";

export const metadata = {
  title: "Bending the training pictures — Manifold",
  description:
    "Data augmentation: make new training pictures out of old ones by moving, turning, mirroring and covering. What each of them brings with 5, 20 and 100 pictures for each digit, which one does harm, and the one question to ask before you use any.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.bend as unknown as Record<string, { mean: number; starts: number[] }>;
const WAYS: [string, string][] = [["nothing", "as they are"], ["move", "moved"], ["turn", "turned"], ["move turn", "moved and turned"], ["rub", "a square rubbed out"], ["move turn rub", "all three"], ["mirror", "mirrored"]];

export default function BendingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Bending the training pictures</>}
        intro={<>A cat that looks to the left is still a cat when it looks to the right. So one photo is really two. And if you turn it a little, make it darker, cut off an ear? How many is it then?</>}
      />

      <div className="lesson">
        <h2>New pictures for free</h2>
        <p>
          A network learns from what it sees. If all your cats look to the left, it may conclude that looking to the left is part of being a cat. You know better. So tell it, by showing it the same cat looking to the right.
        </p>
        <p>
          That&rsquo;s <strong>data augmentation</strong>. Each time a picture is used in training, it&rsquo;s changed a little at random: moved by a few pixels, turned by a few degrees, made larger, darker, covered in one place. The label stays. The network never sees exactly the same picture twice, so it can&rsquo;t learn the pictures by heart.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Digits, five training pictures of each. You mirror half of them at random, left to right. What does that do?</>}
          options={["It helps, there’s twice as much to learn from", "Nothing", "It does harm"]}
          nudge="Locked in. The lab has the measured bars."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Turn a 6 slowly. When does it stop being a 6? Then mirror a 2, a 3 and an 8. After that, compare the bars for 5, 20 and 100 pictures: where does bending bring the most?</>}
          insight={<>With five pictures of each digit, moving, turning and rubbing out together bring three points, from 85.5 to 88.8%. Mirroring costs six. A mirrored 2 or 7 isn&rsquo;t a digit any more, and the network learns shapes that never turn up. With 100 pictures of each, no way of bending helps at all.</>}
        >
          <BendDigitsLab />
        </LabFrame>

        <h2>Measured</h2>
        <Facts
          head={["Training pictures", "5 of each", "20 of each", "100 of each"]}
          nums={[1, 2, 3]}
          rows={[...WAYS.map(([k, n]) => [n, ...[5, 20, 100].map((c) => share(B[`${c} ${k}`].mean, 1))]), ["(no network: the most similar picture)", ...[5, 20, 100].map((c) => share(B[`${c} nearest`].mean, 1))]]}
        />
        <p>Three things are worth noticing. First, bending helps most when there&rsquo;s little to learn from, and even then, three points are within the scatter of single starts (83 to 89% without, 84 to 92% with all three). Second, <strong>wrong bending does harm in every column</strong>. Third, with 100 pictures of each, every kind of bending costs something, from 98.8 down to 96.5% with all three. The test digits all stand neatly in the middle. Whoever trains for crooked ones learns something that nobody asks for here.</p>
        <p>And the last row is a sobering one: no training at all, only the most similar picture. It&rsquo;s as good as the best network in all three columns. That&rsquo;s because these digits are small and tidy. With photos, it would be hopeless.</p>

        <h2>The one question</h2>
        <p>
          Before you use a change, ask: <strong>would a person still give it the same label, and could such a picture turn up later?</strong> If one of the answers is no, leave it.
        </p>
        <Facts
          head={["Change", "Cats and dogs", "Digits", "X-rays of the chest"]}
          rows={[["mirror", "yes", "no, a mirrored 3 isn’t a 3", "no, the heart changes sides"], ["turn by 10°", "yes", "yes", "yes, a little"], ["turn upside down", "rarely useful", "no, 6 becomes 9", "no"], ["other colours", "yes", "there are none", "no, brightness is the message"], ["cut out a piece", "yes", "yes, a small one", "careful: it may be the piece that matters"]]}
        />
        <p>
          In aerial photographs, all directions are equal, so there you may turn and mirror as you like. In each case, the change writes down something <em>you</em> know about the world. It&rsquo;s another way of building in a promise.
        </p>

        <h2>Only in training</h2>
        <p>
          The pictures for testing stay as they are. Otherwise you&rsquo;d measure how well it reads pictures that nobody will ever send. (There&rsquo;s a trick that breaks this rule on purpose: let the network look at several changed versions of the same test picture and take the mean of the answers. It often helps a little, for several times the work.)
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You have 50,000 labelled photos and training with changes makes the training loss <em>worse</em>. Is something broken?</>,
            options: ["Yes, turn it off", "No, that’s expected. Look at the loss on new photos", "Yes, the step size is too large"],
            answer: 1,
            explain: <>You&rsquo;ve made the training harder on purpose, so its loss goes up. If the loss on new photos goes down at the same time, it did its job.</>,
          }]}
        />

        <Backlinks items={[{ label: "Data augmentation as regularisation", href: "/learn/nn-regularisation/data-augmentation" }, { label: "Does it ignore where things are?", href: `${R}/where-things-are` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/where-things-are", label: "Does it ignore where things are?" }} next={{ href: "/learn/convolutional-networks/two-in-one", label: "Two pictures in one" }} />
    </article>
  );
}
