import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BleuLab } from "@/components/labs/BleuLab";

export const metadata = {
  title: "Scoring a translation — Manifold",
  description:
    "BLEU, the standard score for translations: how it counts shared words, pairs and runs, why it punishes short answers, and how it can rate a wrong number higher than a right one. Tested on 1,000 numbers said the French way and the Belgian way.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.numbers;
const codeBleu = `from collections import Counter
from math import exp, log

def runs(words, n):
    return Counter(tuple(words[i:i + n]) for i in range(len(words) - n + 1))

def bleu(written, wanted):
    total = 0
    for n in [1, 2, 3, 4]:
        ours, theirs = runs(written, n), runs(wanted, n)
        found = sum(min(count, theirs[run]) for run, count in ours.items())
        print(f"   runs of {n}: {found} of {sum(ours.values())} found")
        if found == 0:
            return 0.0
        total += log(found / sum(ours.values())) / 4          # the mean of the logarithms
    too_short = min(1, exp(1 - len(wanted) / len(written)))
    return too_short * exp(total)

wanted = "cinq mille trois cent quatre vingt dix sept".split()          # 5,397 as in Paris
for name, text in [("as in Brussels, right", "cinq mille trois cent nonante sept"),
                   ("5,398, wrong", "cinq mille trois cent quatre vingt dix huit")]:
    print(name)
    print("   BLEU:", round(bleu(text.split(), wanted), 3))`;
const outBleu = `as in Brussels, right
   runs of 1: 5 of 6 found
   runs of 2: 3 of 5 found
   runs of 3: 2 of 4 found
   runs of 4: 1 of 3 found
   BLEU: 0.385
5,398, wrong
   runs of 1: 7 of 8 found
   runs of 2: 6 of 7 found
   runs of 3: 5 of 6 found
   runs of 4: 4 of 5 found
   BLEU: 0.841`;

export default function ScoringPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Scoring a translation</>}
        intro={<>A program gives your translation 0.39 points, and a wrong one gets 0.84. Yours was right. What did the program measure?</>}
      />

      <div className="lesson">
        <h2>Many answers are right</h2>
        <p>
          For a photo of a cat, the answer is &ldquo;cat&rdquo;. For a translation, there are a hundred good ones. &ldquo;The guest was satisfied.&rdquo; &ldquo;The customer was happy.&rdquo; If you compare word by word with <em>one</em> reference, you punish people for having other words.
        </p>
        <p>
          The best judge is a human who knows both languages. But humans are slow and expensive, and you want to compare two models every night. So a score was invented that&rsquo;s cheap and <em>roughly</em> agrees with human judges, at least over many sentences: <strong>BLEU</strong>.
        </p>

        <h2>How it counts</h2>
        <ol>
          <li><strong>Shared pieces.</strong> Which share of the single words that the model wrote is also in the reference? Which share of its pairs? Of its triples? Of its runs of four? Each piece counts at most as often as it&rsquo;s there, so that &ldquo;the the the&rdquo; doesn&rsquo;t pay.</li>
          <li><strong>Their mean</strong>, but the kind where one 0 makes everything 0: multiply the four shares and take the fourth root.</li>
          <li><strong>A punishment for being short.</strong> A model that writes only the one word it&rsquo;s sure of would get full marks otherwise.</li>
        </ol>
        <MathBlock>{String.raw`\text{BLEU} = \underbrace{\min\!\left(1,\ e^{1 - r/c}\right)}_{\text{long enough?}}\cdot\ \sqrt[4]{p_1\,p_2\,p_3\,p_4}`}</MathBlock>
        <p>Here r is the length of the reference, c the length of what the model wrote, and <M>{"p_n"}</M> the share of its runs of n words that are found.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>5,397 is &ldquo;cinq mille trois cent quatre-vingt-dix-sept&rdquo; in Paris. In Brussels it&rsquo;s &ldquo;cinq mille trois cent nonante-sept&rdquo;, which is just as right. Which gets more points: the Belgian answer, or 5,39<strong>8</strong> said the Paris way?</>}
          options={["The Belgian one, it’s the right number", "Both the same", "The wrong number"]}
          nudge="Locked in. The lab has both."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare the five answers. For each one, look at which bar is the shortest. Which answer has all its words right and still gets 0? And why doesn&rsquo;t the one that stopped early get 1?</>}
          insight={<>The wrong number gets 0.84 and the right one from Brussels 0.39. The shuffled words find all eight single words, but no pair, and end at 0. The one that stopped early has four full bars and still only 0.55, because it&rsquo;s too short. The score compares <em>strings</em>. It has no idea what a number is.</>}
        >
          <BleuLab />
        </LabFrame>

        <CodeBlock setup={NUMBERS_SETUP} fromScratch={codeBleu} />
        <CodeOutput>{outBleu}</CodeOutput>

        <h2>On a thousand numbers</h2>
        <p>
          One sentence may be bad luck, and BLEU was made for many sentences. So I let two imaginary translators work on {big(T.test)} numbers. The first one speaks Belgian French and makes no mistake. The second one speaks Paris French and gets one small word wrong in nearly every number, so that nearly every number is false:
        </p>
        <Facts
          head={["Translator", "Numbers that are right", "BLEU over all of them"]}
          nums={[1, 2]}
          rows={[["Belgian, no mistake", "100%", T.belgian.bleu.toFixed(2)], ["Paris, one digit wrong each time", share(T["one wrong word"].right), T["one wrong word"].bleu.toFixed(2)]]}
        />
        <p>
          Over all numbers, the order is right, because most numbers are said the same way in both places. But look only at the {T.belgian.differ} numbers where they differ. There, the perfect translator gets {T.belgian["bleu differ"].toFixed(2)}, less than the one that&rsquo;s wrong nearly every time.
        </p>

        <h2>How to use it anyway</h2>
        <ul>
          <li><strong>Compare, don&rsquo;t judge.</strong> &ldquo;BLEU 0.35&rdquo; says little. &ldquo;Our new model has 0.35, the old one 0.31, on the same 3,000 sentences&rdquo; says something.</li>
          <li><strong>Same cutting, same capital letters.</strong> Cut the words differently, and the score changes by several points with the same translation.</li>
          <li><strong>Look at what matters in your job.</strong> For invoices, count the numbers that are right. For us, that&rsquo;s easy: the share of perfect answers, which this track has used all along.</li>
          <li><strong>Read fifty answers yourself.</strong> No score will tell you that the model drops every &ldquo;not&rdquo;.</li>
        </ul>
        <p>
          Newer scores compare the <em>meaning</em> of the two sentences, with vectors from a large model. They forgive other words. But they have their own blind spots, and small numbers and negations are among them.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A model writes &ldquo;the&rdquo; for every sentence. What does it get for its share of single words, and what does BLEU make of it?</>,
            options: ["Full marks, and full marks", "A high share, and close to 0 in the end", "0 and 0"],
            answer: 1,
            explain: <>&ldquo;The&rdquo; is in most references, so its one word is often found. But there are no pairs at all, and the punishment for length is severe. That&rsquo;s what the other two parts are for.</>,
          }]}
        />

        <Callout color={BLUE} title="The general lesson">
          <p style={{ marginBottom: 0 }}>
            Whenever a score is cheap, ask what it can&rsquo;t see. Then make up an answer that&rsquo;s bad and scores well, and one that&rsquo;s good and scores badly. If that&rsquo;s easy, you know where to look yourself.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Pairs and triples of words", href: "/learn/text-as-numbers/pairs-and-triples" }, { label: "Choosing a metric", href: "/learn/evaluation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/beam-search", label: "Greedy and beam search" }} next={{ href: "/learn/recurrent-networks/one-vector", label: "Everything through one vector" }} />
    </article>
  );
}
