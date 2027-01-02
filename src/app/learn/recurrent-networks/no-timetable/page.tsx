import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Tt from "@/data/more/timetable.json";
import { big, share } from "@/lib/say";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Facts } from "@/components/textDraw";
import { CollapsePathLab } from "@/components/labs/CollapsePathLab";
import { SpikesLab } from "@/components/labs/SpikesLab";

export const metadata = {
  title: "Labels without a timetable — Manifold",
  description:
    "Connectionist temporal classification: learning what was said and in which order, without being told when. The blank, the rule for reading a row of labels, a sum over all rows that say the same, and three ways of training compared.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Way = { wrong: number; starts: number[]; "steps with a symbol": number };
const D = Tt as unknown as { ways: Record<string, Way> };
const told = D.ways["told when"], shares = D.ways["a guess: equal shares"], order = D.ways["only the order"];
const codeSum = `import itertools
import numpy as np

# chances for blank, a and b at three moments
odds = np.array([[0.5, 0.4, 0.1],
                 [0.3, 0.5, 0.2],
                 [0.4, 0.1, 0.5]])
symbols = "_ab"

def reads(row):
    joined = [c for c, before in zip(row, "*" + row) if c != before]
    return "".join(c for c in joined if c != "_")

total = {}
for row in itertools.product(range(3), repeat=3):
    chance = np.prod([odds[t, s] for t, s in enumerate(row)])
    word = reads("".join(symbols[s] for s in row))
    total[word] = total.get(word, 0) + chance
for word, chance in sorted(total.items(), key=lambda q: -q[1])[:4]:
    print(f"{word or '(nothing)':9} {chance:.3f}")`;
const outSum = `ab        0.357
a         0.288
b         0.195
(nothing) 0.060`;

export default function NoTimetablePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Labels without a timetable</>}
        intro={<>Somebody says &ldquo;seven&rdquo; into a microphone. You have a hundred little slices of sound and one word. Which slice belongs to the v? Nobody knows, and nobody has to.</>}
      />

      <div className="lesson">
        <h2>The problem with times</h2>
        <p>
          For <Link href={`${R}/labelling`} style={link}>labelling every step</Link>, you need a label for every step. With speech, handwriting or heartbeats you don&rsquo;t have that. You have the recording, and a list of what&rsquo;s in it, in the right order. How long each part takes isn&rsquo;t written anywhere.
        </p>
        <p>
          You could ask somebody to mark all the times by hand. That takes many times as long as the recording itself. Or you could guess, and tell the network that each letter takes an equal share. You&rsquo;ll see below how badly that goes.
        </p>

        <h2>One more symbol, and one rule</h2>
        <p>
          Let the network say something at every moment, and allow it to say <strong>nothing</strong>. We write that as a blank, _. Then read its row of answers like this: first <strong>join what repeats</strong>, then <strong>drop the blanks</strong>.
        </p>
        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the four rows. Then write one of your own that says &ldquo;hello&rdquo;. How do you get the double l?</>}
          insight={<>Many rows say the same word, thousands even with a dozen moments. And a double letter needs a blank in between: without it, both would be joined into one.</>}
        >
          <CollapsePathLab />
        </LabFrame>

        <h2>All rows that say the same count as right</h2>
        <p>
          Now the trick. We don&rsquo;t tell the network which row we want. We say: give as much chance as possible to <em>all rows together</em> that read as the right answer.
        </p>
        <MathBlock>{r`\text{loss} = -\ln \sum_{\text{rows that read as the answer}} \ \prod_t p_t(\text{symbol at } t)`}</MathBlock>
        <p>Here it is in small, with three moments and the symbols a and b:</p>
        <CodeBlock setup={""} fromScratch={codeSum} />
        <CodeOutput>{outSum}</CodeOutput>
        <p>
          The likeliest single row is _ab, with 0.5 &middot; 0.5 &middot; 0.5 = 0.125. But for the answer <em>ab</em>, aab, abb, a_b and ab_ count as well. Together they make 0.36, nearly three times as much.
        </p>
        <p>
          Adding up all rows one by one would take for ever. As with <Link href={`${R}/best-path`} style={link}>the best path</Link>, a table does it: how much chance do all rows have that have got <em>this far</em> into the answer by <em>this moment</em>? Only this time you add where you took the largest before. The method is called <strong>CTC</strong>, connectionist temporal classification.
        </p>

        <h2>Does it work?</h2>
        <PredictPrompt
          accent={BLUE}
          prompt={<>One network gets the exact times. Another one only the order. Both are scored by how many symbols they get wrong. Who wins?</>}
          options={["The one with the exact times, it knows more", "The one with only the order", "Both are equally good"]}
          nudge="Locked in. The last tile of the lab has the shares."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the same recording with all three networks. The coloured bars at the top show when each symbol really was there. How do the curves differ?</>}
          insight={<>Told the times, it speaks for as long as a symbol lasts. Told only the order, it gives a short spike and is silent otherwise. That&rsquo;s all it needs, and it does no worse: {share(order.wrong)} wrong symbols, against {share(told.wrong)}.</>}
        >
          <SpikesLab />
        </LabFrame>
        <Facts
          head={["It was told", "Wrong symbols", "Speaks at"]}
          nums={[1, 2]}
          rows={[
            ["the exact time of every symbol", share(told.wrong), `${share(told["steps with a symbol"])} of the moments`],
            ["a wrong guess: all symbols equally long", share(shares.wrong), `${share(shares["steps with a symbol"])}`],
            [<strong key="o">only the order</strong>, <strong key="w">{share(order.wrong)}</strong>, share(order["steps with a symbol"])],
          ]}
        />
        <p>
          The guess is a disaster: it teaches the network something wrong about every single recording. And knowing the exact times brings no advantage. If you&rsquo;re told when, you&rsquo;re also asked to get every moment right, and a short doubt in the middle of a symbol cuts it in two. Then it&rsquo;s read twice. The network that only cares about the order learns to avoid exactly that.
        </p>

        <Callout color={BLUE} title={<>What it takes for granted</>}>
          The answers must come in the same order as the signal, and there can&rsquo;t be more of them than moments. That fits speech and handwriting. It doesn&rsquo;t fit translation, where words change places. For that you need <Link href={`${R}/reader-and-writer`} style={link}>a reader and a writer</Link>.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "What does the row “b_oo_o_k_” say?", options: ["bok", "book", "boook"], answer: 1, explain: "Join repeats: b _ o _ o _ k _. Drop the blanks: b o o k. The blank between the two o’s keeps them apart." },
            { q: "With two moments and the answer “a”, which rows count?", options: ["Only aa", "aa, a_ and _a", "All rows with an a in them"], answer: 1, explain: "aa is joined into a. In a_ and _a, the blank drops out. A row like ab would say “ab”." },
            { q: "Why does the network give short spikes instead of long stretches?", options: ["It’s faster that way", "One moment of each symbol is enough for the reading, and blanks in between cost nothing", "A mistake in training"], answer: 1, explain: "The loss only asks what the row reads as. One sure moment does it. It also means that CTC tells you what was said, but not reliably when." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Sliding over text and sound", href: "/learn/convolutional-networks/text-and-sound" }, { label: "How far apart are two spellings?", href: "/learn/text-as-numbers/spellings" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/best-path", label: "The best path through the labels" }} next={{ href: "/learn/recurrent-networks/stacking", label: "Stacking layers, and dropout" }} />
    </article>
  );
}
