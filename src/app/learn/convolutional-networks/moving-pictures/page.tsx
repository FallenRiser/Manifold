import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Fi from "@/data/more/film.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FilmStripLab } from "@/components/labs/FilmStripLab";

export const metadata = {
  title: "Moving pictures — Manifold",
  description:
    "Video for networks: why a single frame can't tell left from right, why averaging the answers of all frames doesn't help either, and two ways of looking at time: frames as channels, and a window that also slides through time.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type W = { right: number; weights: number; "film backwards, answer turned round": number };
const D = Fi as unknown as { pictures: number; ways: Record<string, W> };
const K = Object.keys(D.ways);

export default function MovingPicturesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Moving pictures</>}
        intro={<>Here&rsquo;s a photo of a door, half open. Is somebody opening it or closing it? You can stare at it as long as you like. The answer isn&rsquo;t in the picture.</>}
      />

      <div className="lesson">
        <h2>What a single picture can&rsquo;t know</h2>
        <p>
          A film is a stack of pictures. So can&rsquo;t you simply use a network for pictures, picture by picture? For many questions, yes. &ldquo;Is there a horse?&rdquo; can be answered from one frame. &ldquo;Is the horse getting up or lying down?&rdquo; can&rsquo;t.
        </p>
        <LabFrame
          accent={AQUA}
          tryThis={<>Look only at the middle picture and guess. Then play the film. Do this for all four. After that, let one run backwards.</>}
          insight={<>In the middle picture, the digit can be in the same places for all four directions. So you guess, and so does the network: {share(D.ways["one picture"].right)}. With five pictures it&rsquo;s child&rsquo;s play. And backwards, the same five pictures mean the opposite. The information isn&rsquo;t in the pictures, it&rsquo;s in their <em>order</em>.</>}
        >
          <FilmStripLab />
        </LabFrame>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A cheap idea: let the network look at each of the five pictures on its own, and average its five answers. How often does it get the direction right?</>}
          options={["About 33%", "About 70%", "About 100%"]}
          nudge="Locked in. The table has four ways of doing it."
        />
        <Facts
          head={["Way", "Right", "Weights"]}
          nums={[1, 2]}
          rows={K.map((k) => [k, share(D.ways[k].right), big(D.ways[k].weights)])}
        />
        <p>
          Five blind answers don&rsquo;t make a seeing one. An average doesn&rsquo;t care about the order, so it can&rsquo;t know what only the order says. (The few points above 25% come from the first and last picture, where the digit is a bit more often near the edge it started from or is heading to.)
        </p>

        <h2>Two ways to let time in</h2>
        <ol>
          <li>
            <strong>Pictures as channels.</strong> A colour photo has three layers, red, green and blue. So hand over the five pictures as five layers. The first window sees the same spot at all five moments and can compare them. Nothing else in the network has to change.
          </li>
          <li>
            <strong>A window with depth.</strong> Until now, the window was 3 by 3 pixels and slid right and down. Make it 3 by 3 by 3 and let it slide through time as well. It finds the same movement whenever it happens, early or late. That&rsquo;s a <strong>3D convolution</strong>.
          </li>
        </ol>
        <p>
          Both get everything right here. The second one has more than twice the weights and much more to calculate, because the window has 27 numbers instead of 9 and also slides along a third direction. For long films it&rsquo;s worth it: the same way of walking, once at the start and once at the end, needs to be learned only once.
        </p>

        <h2>What people do with real films</h2>
        <Facts
          head={["Way", "Good for", "Price"]}
          rows={[
            ["one picture now and then", "what is in the film", "hardly anything. Always try it first"],
            ["differences between pictures", "where something moves", "very little, but the camera must stand still"],
            ["pictures as channels", "short movements", "the length is fixed"],
            ["3D convolution", "movements at any time", "slow, needs many films"],
            ["codes for each picture, then a transformer or a recurrent network", "long films, stories", "two stages to train"],
          ]}
        />
        <Callout color={AQUA} title={<>Check the cheap way first</>}>
          In many famous collections of films, a single frame is enough to name the action: grass and a goal mean football. So a network for films can get a high score without ever looking at movement. Shuffle the pictures of each film and test again. If the score stays the same, time played no part.
        </Callout>

        <Quiz
          accent={AQUA}
          questions={[
            { q: "Which question needs more than one picture?", options: ["Is there a person?", "Is the person sitting down or standing up?", "What colour is the coat?"], answer: 1, explain: "Halfway between sitting and standing, both look the same. Only the order of the pictures tells you." },
            { q: "You shuffle the order of the pictures, and the network’s score doesn’t change. What do you learn?", options: ["It’s robust, that’s good", "It doesn’t use movement at all", "The films are too short"], answer: 1, explain: "If order doesn’t matter to the network, it answers from the look of single pictures. That may be fine, but then a cheaper network does the same job." },
            { q: "What’s the advantage of a 3D window over pictures as channels?", options: ["It’s faster", "It recognises the same movement at any time in the film", "It needs no training"], answer: 1, explain: "Sliding through time means the same weights at every moment. With channels, a movement at the beginning and the same one at the end are two different things to learn." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Follow it through the film", href: "/learn/seeing-more/follow-through-the-film" }, { label: "Sliding over text and sound", href: `${R}/text-and-sound` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/text-and-sound", label: "Sliding over text and sound" }} next={{ href: "/learn/convolutional-networks/tiny-changes", label: "Tiny changes, wrong answers" }} />
    </article>
  );
}
