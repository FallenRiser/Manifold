import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { OwnHandLab } from "@/components/labs/OwnHandLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "Your own hand — Manifold",
  description:
    "Collect your own test set: write twenty digits in the browser, and see how each step of the repair would have read them. Nothing leaves your computer. What twenty digits can tell you, and what they can't.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function YourOwnHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Other people’s hands"]}
        title={<>Your own hand</>}
        intro={<>So far, a simulated pen has done the writing. That&rsquo;s useful, and it&rsquo;s cheating a bit. Now it&rsquo;s your turn.</>}
      />

      <div className="lesson">
        <Letter act={3} page={16}>How well does it read you?</Letter>
        <h2>A test that nobody has simulated</h2>
        <p>
          I made up all the writers. Their 7s have a bar or none, because I thought of these two. If you write a 7 in a third way, it isn&rsquo;t in any of my numbers. So all the scores in this capstone apply to <strong>my</strong> made-up people first of all. The only way to find out what they&rsquo;re worth is a real hand.
        </p>
        <p>
          Write twenty digits, quickly, as on an envelope. After each one, all the stages of the repair read it: the network of the first morning, the steps one after another, and the repaired network. Your drawings are stored in this browser and nowhere else, so you&rsquo;ll find them here again next time.
        </p>

        <LabFrame
          accent={CORAL}
          tryThis={<>Before you begin, guess: how many of your 20 will the repaired network read? Then write. Look at the ones with a red border: do they have something in common? Is it the way you write one certain digit, or were you simply careless?</>}
          insight={<>Whatever comes out, it&rsquo;s your number and not mine. If it&rsquo;s much lower than the 98% of the simulated writers, you&rsquo;ve just found out something true about this machine: it knows the simulated people better than you. In real life, this is where the next hundred drawings would be collected.</>}
        >
          <OwnHandLab />
        </LabFrame>

        <h2>What twenty digits can tell you</h2>
        <p>
          Suppose 17 of 20 were read rightly. That&rsquo;s 85%. But with only twenty, chance has a lot to say: the true share could well lie anywhere between 64% and 95% (a <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>95% interval</Link>). So you can&rsquo;t say whether it&rsquo;s better or worse than 90%. But you can say something else with certainty: whether it&rsquo;s closer to 98% or to 20%. And that&rsquo;s the question on the first day.
        </p>
        <p>
          And then there&rsquo;s something that no number can give you. You&rsquo;ve <strong>seen</strong> which ones go wrong. Three failures with your own eyes on them are worth more for the next step than three decimal places.
        </p>

        <h2>Now ask somebody else</h2>
        <p>
          Hand the mouse, or your phone, to somebody who doesn&rsquo;t know what it&rsquo;s about. Say only: &ldquo;Please write a 7.&rdquo; You&rsquo;ll be surprised what people do. They write in the corner. They write very small. They cross something out. They write &ldquo;seven&rdquo;. Every one of these is a kind of input that doesn&rsquo;t exist on the desk.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The repaired network reads all of your 20 digits. What do you know now?</>,
            options: ["It reads 100% of all digits", "It copes with your hand, on this screen, today. With other people, it can still fail", "Nothing, 20 are too few"],
            answer: 1,
            explain: <>All twenty come from <em>one</em> writer. As on page 4: what counts is the number of people, not the number of digits.</>,
          }]}
        />

        <Redirect>When did you last use your own product as a stranger would? With your own photo, your own voice, your own form? Do it today, and don&rsquo;t be careful.</Redirect>
        <RuleStamp page="your-own-hand" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/the-old-ones-too", label: "Don't forget the old ones" }} next={{ href: "/learn/worked-on-my-desk-capstone/sure-and-wrong", label: "Sure, and wrong" }} />
    </article>
  );
}
