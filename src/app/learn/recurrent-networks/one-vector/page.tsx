import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SqueezeLab } from "@/components/labs/SqueezeLab";

export const metadata = {
  title: "Everything through one vector — Manifold",
  description:
    "The bottleneck between a reader and a writer: whatever the sentence says has to fit into one row of numbers. How quickly that fails, measured on lists of digits, why a bigger row only moves the wall, and the idea that took it down.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.squeeze as unknown as { lengths: number[]; steps: number } & Record<string, number[]>;

export default function OneVectorPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Everything through one vector</>}
        intro={<>Listen to a list of twenty digits, once. Now repeat it. You&rsquo;ll get the first few and the last few. Our translator has the same problem, and it&rsquo;s built into it.</>}
      />

      <div className="lesson">
        <h2>The narrow place</h2>
        <p>
          Look at the <Link href={`${R}/reader-and-writer`} style={link}>translator</Link> once more. The reader reads the whole sentence. The writer writes the whole sentence. And between the two there&rsquo;s <em>one</em> row of numbers. A sentence of three words has to go through it, and so does one of fifty.
        </p>
        <p>
          For numbers up to a million that was no trouble, because there are at most six digits in them. So let&rsquo;s take a job in which every single item matters: read a list of random digits and repeat it. No digit helps you to guess another. There&rsquo;s no shortcut.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A reader and a writer with 32 numbers between them were trained on lists of 1 to 16 digits. How many digits of a list of 16 come back right?</>}
          options={["Nearly all, 32 numbers are plenty for 16 digits", "About three quarters", "About a third"]}
          nudge="Locked in. The lab has the measured curves."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Follow the curve for 32 numbers. Where does it start to fall? Then double the vector, and double it again. How many more digits does each doubling buy?</>}
          insight={<>With 32 numbers, lists of 4 come back nearly whole, and at 16 only 35% of the digits are right, where a guess gets 10%. Doubling to 64 brings 47%, doubling again 62%. So each doubling moves the wall by about four digits, and costs four times the weights. There&rsquo;s no size that&rsquo;s large enough for every sentence.</>}
        >
          <SqueezeLab />
        </LabFrame>

        <h2>It isn&rsquo;t about space</h2>
        <p>
          Is the vector simply too small? Work it out. A list of 16 digits is one of <M>{"10^{16}"}</M> lists, and that takes 53 bits. The vector has 32 numbers of 32 bits each, 1,024 bits. So the list would fit in there <em>nineteen times</em>.
        </p>
        <p>
          The trouble isn&rsquo;t space. It&rsquo;s the way in and the way out. The reader has to find a code, by descent, in which 16 digits lie side by side without blurring each other, and it has to add the last digit without disturbing the first. The writer has to learn to take it apart again. And whatever goes wrong at the end of a long list has to be <Link href={`${R}/why-it-fades`} style={link}>told to the beginning</Link>, through both networks.
        </p>
        <p>More training helps a little, larger vectors help a little. (These networks learned for {big(Q.steps)} steps. With ten times as many, every curve would lie higher. But each would still fall.)</p>
        <Facts
          head={["Digits in the list", ...Q.lengths.map(String)]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={["32", "64", "128"].map((d) => [`${d} numbers`, ...Q[d].map((v) => share(v))])}
        />
        <p>The last column lies outside the training, which ended at 16 digits.</p>

        <h2>How translators noticed</h2>
        <p>
          In 2014, networks like ours began to translate real sentences. Up to about 20 words they were astonishingly good. Beyond that, the quality fell with every further word, and people found two tricks:
        </p>
        <ul>
          <li><strong>Turn the sentence round.</strong> If the reader reads it backwards, the first words come last and are fresh in memory when the writer starts with them. A strange trick, and it helped a lot.</li>
          <li><strong>Read both ways</strong> and hand over the last state from both sides.</li>
        </ul>
        <p>Both make the best of a narrow door. Neither makes it wider.</p>

        <h2>Take the door off its hinges</h2>
        <p>
          The reader had a state after <em>every</em> word. We threw all of them away except the last. What if the writer could go back and look at them, at each word it writes? While it writes the seventh digit, it looks at the state after the seventh digit. Then nothing has to be squeezed.
        </p>
        <p>
          But who tells it where to look? It has to find out by itself, with a small network that learns to point. That idea was published in 2014, is called <strong>attention</strong>, and it has changed the whole field. The next track begins at this door.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>What&rsquo;s the best argument against &ldquo;just use a vector of 4,096 numbers&rdquo;?</>,
              options: ["The memory table alone would have 16 million weights, and long texts would still not fit", "Computers can’t store it", "It would be too accurate"],
              answer: 0,
              explain: <>4,096 squared is almost 17 million, and a gated network has three or four such tables. And a book still doesn&rsquo;t go through one vector.</>,
            },
            {
              q: <>For which job is squeezing everything into one vector exactly what you want?</>,
              options: ["Translating a contract", "Deciding which of 20 forums a post belongs to", "Repeating a telephone number"],
              answer: 1,
              explain: <>There, most of the text may be forgotten. Only the topic counts, and it fits into a few numbers. A narrow place is a fault only if the details matter.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "A reader and a writer", href: `${R}/reader-and-writer` }, { label: "Bits and surprise", href: "/learn/math-foundations/entropy" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/scoring", label: "Scoring a translation" }} next={{ href: "/learn/recurrent-networks/when-to-use", label: "When to still use one" }} />
    </article>
  );
}
