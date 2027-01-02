import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Os from "@/data/more/onestep.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OneJumpLab } from "@/components/labs/OneJumpLab";

export const metadata = {
  title: "One step instead of fifty — Manifold",
  description:
    "Distillation of a diffusion model: a student learns to jump from noise to picture in one pass. It keeps nearly all of the quality at a fiftieth of the cost, needs a teacher first, and gives up the chance to improve by taking more steps.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q = { clear: number; far: number; distance: number };
const D = Os as unknown as { teacher: Record<string, Q>; student: Q; "seconds to make the pairs": number };
const T = D.teacher, S = D.student;

export default function OneJumpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>One step instead of fifty</>}
        intro={<>Fifty steps make a fine digit. But it&rsquo;s always the same fifty steps: from this noise to that digit. So why not learn the way by heart?</>}
      />

      <div className="lesson">
        <h2>What if you just take one step?</h2>
        <p>
          <Link href={`${R}/fewer-steps`} style={link}>Fewer steps</Link> showed how far you can go down with a cleverer path. Let&rsquo;s take it to the end and ask the network to do everything at once. From pure noise, guess the finished digit.
        </p>
        <p>
          It does what any network does when there are many right answers: it says the average. From pure noise, every 7 is still possible, so you get a blur of all sevens, and nearly the same blur every time.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Now train a second network on pairs: this noise, and the digit that the first one makes of it in 50 steps. How well does the second one do in a single step?</>}
          options={["As blurred as the first one with one step", "Halfway in between", "Nearly as well as 50 steps"]}
          nudge="Locked in. Compare the last two choices in the lab."
        />
        <LabFrame
          accent={VIOLET}
          tryThis={<>All four rows start from the same noise. First compare the teacher with 1 and with 50 steps. Then compare the 50 steps with the student, digit by digit.</>}
          insight={<>The teacher&rsquo;s single step is a smear, {T["1"].far.toFixed(0)} away from real digits. The student&rsquo;s single step is hardly different from the teacher&rsquo;s fifty: {share(S.clear)} clear digits against {share(T["50"].clear)}.</>}
        >
          <OneJumpLab />
        </LabFrame>

        <h2>Why can the student do it?</h2>
        <p>
          Because the question has changed. The teacher was asked: &ldquo;which picture is behind this noise?&rdquo; There are countless answers, so it had to average. The student is asked: &ldquo;which picture does <em>the teacher</em> make of this noise?&rdquo; With the <Link href={`${R}/fewer-steps`} style={link}>version without dice</Link>, there&rsquo;s exactly one. No averaging, no blur.
        </p>
        <p>
          The fifty steps have done the real work: they&rsquo;ve <em>chosen</em>, for every handful of noise, one digit out of all possible ones. The student only learns the list of choices by heart, or rather the rule behind it.
        </p>
        <Facts
          head={["Who", "Steps", "Clearly a digit", "Distance to real digits"]}
          nums={[1, 2, 3]}
          rows={[...["1", "2", "4", "10", "50"].map((k) => ["teacher", k, share(T[k].clear), T[k].far.toFixed(1)]), [<strong key="s">student</strong>, <strong key="o">1</strong>, <strong key="c">{share(S.clear)}</strong>, <strong key="f">{S.far.toFixed(1)}</strong>]]}
        />
        <p>
          On these tiny pictures, the teacher already gets by with 4 steps. With large pictures it needs 20 to 50, and there the gain is much larger.
        </p>

        <h2>The price</h2>
        <ul>
          <li><strong>You need the teacher first.</strong> And it has to draw thousands of pictures as lessons. Here, 30,000 digits took {Math.round(D["seconds to make the pairs"])} seconds. With large pictures, it&rsquo;s days.</li>
          <li><strong>It can&rsquo;t get better than the teacher,</strong> and usually it&rsquo;s a little worse.</li>
          <li><strong>No more dial.</strong> With the teacher, you could take more steps for more quality. The student knows only the one jump.</li>
          <li><strong>Harder to steer.</strong> Many tricks, such as <Link href={`${R}/fill-the-hole`} style={link}>filling a hole</Link>, reach into the steps in between. The student has none.</li>
        </ul>

        <h2>Relatives</h2>
        <Facts
          head={["Method", "The idea"]}
          rows={[
            ["progressive distillation", "the student does two steps of the teacher in one. Then it becomes the teacher. 64, 32, 16, 8, 4 …"],
            ["consistency models", "every point on the same path must lead to the same picture. So you can jump from anywhere, and jump again if you want more quality"],
            ["with a detective", "a GAN-like judge makes the single step sharp where the average would blur it"],
          ]}
        />
        <Callout color={VIOLET} title={<>The same word as with language models</>}>
          Distillation always means: a small or quick network learns from the answers of a large or slow one. You&rsquo;ve seen it as <Link href="/learn/large-language-models/a-small-student" style={link}>a small student</Link>. There, the student became smaller. Here, it became quicker.
        </Callout>

        <Quiz
          accent={VIOLET}
          questions={[
            { q: "Why is one step of the original network blurred?", options: ["It has too few weights", "From pure noise, many pictures are possible, and it answers with their average", "One step is numerically unstable"], answer: 1, explain: "At the start, the noise says nearly nothing about the picture. The best single guess is the average of everything that could still come out." },
            { q: "Why must the teacher work without dice when it makes the lessons?", options: ["So that every noise belongs to exactly one picture", "To save time", "Dice would make the digits worse"], answer: 0, explain: "With dice, the same noise would lead to another picture each time. The student would again have many right answers for one question, and answer with a blur." },
            { q: "You have a student with one step, and the quality isn’t quite enough. What can you do?", options: ["Let it take 50 steps", "Go back to the teacher, or train a consistency model that may jump several times", "Give it more noise"], answer: 1, explain: "The plain student knows a single jump. A consistency model may add noise again and jump once more, so 2 or 4 steps give you some of the quality back." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "A small student (distillation)", href: "/learn/large-language-models/a-small-student" }, { label: "Straight paths (flow matching)", href: `${R}/straight-paths` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/fewer-steps", label: "Fewer steps" }} next={{ href: "/learn/diffusion/arrows", label: "Arrows towards the data" }} />
    </article>
  );
}
