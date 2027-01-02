import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WrongWordLab } from "@/components/labs/WrongWordLab";

export const metadata = {
  title: "Learning with the answer in hand — Manifold",
  description:
    "Teacher forcing: during training, a writer reads the right previous word instead of its own. Why that's fast, what can go wrong later, and what three ways of training really did to our translator. With a lab in which you put a wrong word in its mouth.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.numbers;
const WAYS: ["the right word" | "half and half" | "its own word", string][] = [["the right word", "always the right word"], ["half and half", "the right word half of the time"], ["its own word", "always its own word"]];

export default function AnswerInHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Learning with the answer in hand</>}
        intro={<>A learner driver has a teacher with a second set of pedals. No mistake ever has consequences. Then comes the first day alone.</>}
      />

      <div className="lesson">
        <h2>Which word does the writer read?</h2>
        <p>
          The <Link href={`${R}/reader-and-writer`} style={link}>writer</Link> reads the word it has just written. But at the start of training, what it writes is rubbish. It should say &ldquo;quatre vingt dix sept&rdquo; and says &ldquo;mille&rdquo; first. What should it learn at the second step? How to go on after <em>mille</em>? That&rsquo;s no use to anybody.
        </p>
        <p>
          So during training, people cheat. Whatever the writer said, at the next step it&rsquo;s handed the <strong>right</strong> word. Every step then starts from a clean slate, and one bad beginning doesn&rsquo;t spoil the rest of the sentence. It&rsquo;s called <strong>teacher forcing</strong>.
        </p>
        <Facts
          head={["Step", "It should write", "It wrote", "It reads next, in training", "It reads next, later"]}
          rows={[["1", "quatre", "mille", "quatre", "mille"], ["2", "vingt", "vingt", "vingt", "vingt"], ["3", "dix", "six", "dix", "six"]]}
        />

        <h2>The catch</h2>
        <p>
          Look at the last two columns. In training, the writer has <em>never</em> had to go on after one of its own mistakes. Later it will have to. It then stands in a place that it has never seen, with nobody at the second set of pedals. One wrong word can lead to the next. That&rsquo;s called <strong>exposure bias</strong>: it was only ever exposed to perfect beginnings.
        </p>
        <p>How bad is it? Try it out. The translator below was trained with the right word at each step. You put another word in its mouth:</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The writer is at 5,397, &ldquo;cinq mille trois cent&hellip;&rdquo;. You force the third word to be <em>six</em> instead of <em>trois</em>. What will it do with the rest?</>}
          options={["Go on as before: only one word is wrong", "Go on, but other words change as well", "Stop at once"]}
          nudge="Locked in. The lab opens with exactly this case."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>See what follows after <em>six</em>. Then put the wrong word at the first place, and at the last but one. Where does it recover best, and where does it go off the rails? And can you find a case where it says something that isn&rsquo;t a number at all?</>}
          insight={<>After &ldquo;cinq mille six&rdquo;, it goes on with &ldquo;cent quatre vingt treize&rdquo;. So one wrong word made a second one wrong: 93 instead of 97. Put <em>six</em> at the very start, and it gets worse: &ldquo;six mille trois cent quatre vingt dix mille quatre&rdquo; isn&rsquo;t a number in any language. A wrong word near the end does little harm.</>}
        >
          <WrongWordLab />
        </LabFrame>

        <h2>Three ways to train, measured</h2>
        <p>
          The obvious repair: sometimes let it read its <em>own</em> word in training, so that it learns to live with mistakes. I trained the translator in three ways, from five starts each, with everything else equal. This is the share of unseen numbers that came out perfectly:
        </p>
        <Facts
          head={["In training it reads", "after 300 steps", "600", "1,200", "2,400"]}
          nums={[1, 2, 3, 4]}
          rows={WAYS.map(([k, name]) => [name, ...[0, 1, 3, 7].map((i) => share(T[k].curve[i], 1))])}
        />
        <p>
          The mixture is best, from start to finish. Its five starts end between {share(Math.min(...T["half and half"].starts), 1)} and {share(Math.max(...T["half and half"].starts), 1)}, and those with only the right word between {share(Math.min(...T["the right word"].starts), 1)} and {share(Math.max(...T["the right word"].starts), 1)}. So the difference is real, and it&rsquo;s small. Even the hardest way, always its own word, works here in the end. It&rsquo;s only slower at the beginning.
        </p>
        <p>
          Don&rsquo;t expect more from it than that. Our sentences have at most 12 words. The longer the text, the more chances to go astray, and the more it matters. For long texts, though, reading one&rsquo;s own words in training is slow: the steps can&rsquo;t be worked out side by side any more. That&rsquo;s why large models are trained with the right word throughout, on so much text that they&rsquo;ve seen nearly every kind of strange beginning anyway.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Your model has a very low loss on the validation set, but the texts it writes go round in circles. What&rsquo;s the likely reason?</>,
              options: ["The loss is measured with the right previous word at each step, writing isn’t", "The validation set is too small", "The step size is too large"],
              answer: 0,
              explain: <>The loss answers: how good is it one word after a perfect beginning? Writing asks for hundreds of words after its own beginning. Judge a writer by what it writes.</>,
            },
            {
              q: <>Why not start with &ldquo;always its own word&rdquo;?</>,
              options: ["It’s forbidden", "At the start its own words are nonsense, so it practises going on after nonsense", "It would need more memory"],
              answer: 1,
              explain: <>That&rsquo;s why it lags behind at 300 steps. A common compromise begins with the right word and uses more and more of its own as it gets better.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="Where you'll meet it again">
          <p style={{ marginBottom: 0 }}>
            The same gap shows up wherever a model is trained on somebody else&rsquo;s good behaviour and then has to act on its own: a car that learned from careful drivers has never seen what to do <em>after</em> it has drifted off the lane.
          </p>
        </Callout>

        <Backlinks items={[{ label: "A reader and a writer", href: `${R}/reader-and-writer` }, { label: "How surprised was the model?", href: `${R}/how-surprised` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/reader-and-writer", label: "A reader and a writer" }} next={{ href: "/learn/recurrent-networks/beam-search", label: "Greedy and beam search" }} />
    </article>
  );
}
