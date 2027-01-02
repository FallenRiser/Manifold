import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { NUMBERS_SETUP } from "@/lib/runtimeSetup";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { CopyMapLab } from "@/components/labs/CopyMapLab";

export const metadata = {
  title: "Attention & transformers — Manifold",
  description:
    "A writer that may look back at every word that was read, instead of living off one summary. What that changes on lists of digits, how the network decides where to look, and the way from this one idea to the models behind today's chat programs.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const C = facts.copy as unknown as { lengths: number[] } & Record<string, number[]>;
const Q = seq.squeeze as unknown as Record<string, number[]>;
const codeLook = `# What the reader noted after each of five digits (made up, two numbers each), and the digits themselves
notes = np.array([[2.0, 0.1], [1.4, 1.5], [0.1, 2.1], [-1.4, 1.4], [-2.0, 0.0]])
digits = [7, 3, 9, 4, 1]

def look_back(question):
    scores = notes @ question                       # how well does each note fit the question?
    weights = np.exp(scores) / np.exp(scores).sum()   # turn scores into shares that add up to 1
    return weights

for name, question in [("first", [4, 0]), ("third", [0, 4]), ("last", [-4, 0])]:
    weights = look_back(np.array(question))
    print(f"asks for the {name}: looks at {np.round(weights, 2)} -> {digits[weights.argmax()]}")`;
const outLook = `asks for the first: looks at [0.92 0.08 0.   0.   0.  ] -> 7
asks for the third: looks at [0.   0.08 0.87 0.05 0.  ] -> 9
asks for the last: looks at [0.   0.   0.   0.08 0.92] -> 1`;

export default function AttentionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Beginner"]}
        title={<>Opening the squeeze</>}
        intro={<>Somebody reads you sixteen digits, and you have to repeat them. From memory, you&rsquo;ll manage seven. With the note in front of you, all sixteen. So why did we take the note away from our translator?</>}
      />

      <div className="lesson">
        <h2>The door from the last track</h2>
        <p>
          The <Link href="/learn/recurrent-networks/reader-and-writer" style={link}>translator</Link> of the last track had two halves. The reader read the sentence, the writer wrote it in French, and between them stood <em>one</em> row of numbers. Whatever didn&rsquo;t fit through that door was lost. With a list of 16 random digits, only{" "}
          {share(Q["32"][4])} came back right.
        </p>
        <p>
          But look at what the reader does on its way. It makes a note after <em>every</em> digit. We only ever used the last one and threw all the others away. What if we keep them? Then the writer, whenever it writes a digit, can go through all the notes and take what it needs.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The same networks, the same training. The only change: the writer may look back at all sixteen notes. How many of 16 digits come back right now?</>}
          options={["About half", "About three quarters", "Nearly all"]}
          nudge="Locked in. The lab has both, side by side."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the writer from digit to digit and watch where it looks. Nobody showed it. Then compare the two bars for lists of 8, 16 and 20 digits.</>}
          insight={<>At each digit, the writer looks at exactly the place it&rsquo;s about to copy, nearly always with more than 90% of its weight. Nobody told it that the two lists run in step. At 16 digits, 98% come back right, where one vector gave 35%. And at 20 digits, longer than any list in training, it&rsquo;s still 91% against 30%.</>}
        >
          <CopyMapLab />
        </LabFrame>

        <h2>Who tells it where to look?</h2>
        <p>
          Nobody. At each step, the writer asks a <strong>question</strong>, which is a row of numbers. Every note is compared with it. The better a note fits, the more it counts. Then the writer gets a mixture of all notes, with these shares. That&rsquo;s called <strong>attention</strong>.
        </p>
        <MathBlock>{String.raw`\text{what the writer gets} = \sum_i \underbrace{a_i}_{\text{share of note } i}\cdot \text{note}_i, \qquad \sum_i a_i = 1`}</MathBlock>
        <p>
          Everything in it is a smooth sum. So if the answer was wrong, the slope flows back through the shares, and the network learns to ask better questions. It learns to look at the right place because looking there makes the answer right.
        </p>
        <CodeBlock setup={NUMBERS_SETUP} fromScratch={codeLook} />
        <CodeOutput>{outLook}</CodeOutput>
        <p>Three questions, three different places. The notes stayed the same. In the code, the questions are chosen by hand. In a network, they&rsquo;re learned.</p>

        <h2>What became of it</h2>
        <p>
          In 2014 this was a repair for translators with recurrent networks. Three years later, a group of researchers asked: if every word can look at every other word directly, what do we still need the recurrence for? They left it out. What remained is called a <strong>transformer</strong>, and it&rsquo;s inside nearly every large language model today.
        </p>
        <p>In this track you&rsquo;ll build one, piece by piece:</p>
        <Facts
          head={["Chapter", "The question it answers"]}
          rows={[
            [<Link key="a" href={`${R}/soft-look-up`} style={link}>Looking back</Link>, "How does a question find the right note?"],
            [<Link key="b" href={`${R}/every-word`} style={link}>Self-attention</Link>, "What if all words ask at the same time?"],
            [<Link key="c" href={`${R}/no-order`} style={link}>Order</Link>, "Without reading in order, how does it know the order?"],
            [<Link key="d" href={`${R}/the-other-half`} style={link}>The block</Link>, "What else is needed besides looking?"],
            [<Link key="e" href={`${R}/the-encoder`} style={link}>The whole machine</Link>, "How do the parts fit together, and how is it trained?"],
            [<Link key="f" href={`${R}/the-square`} style={link}>What it costs</Link>, "Why are long texts so expensive, and what helps?"],
            [<Link key="g" href={`${R}/which-one`} style={link}>Judgement</Link>, "When is it the right choice, and when isn’t it?"],
          ]}
        />

        <Callout color={BLUE} title="Don't take the word literally">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Attention&rdquo; is a friendly name for a weighted mean. The network doesn&rsquo;t concentrate, and it isn&rsquo;t aware of anything. Whenever a sentence about attention sounds deep, replace the word by &ldquo;weighted mean&rdquo; and read it again.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Everything through one vector", href: "/learn/recurrent-networks/one-vector" }, { label: "A reader and a writer", href: "/learn/recurrent-networks/reader-and-writer" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks", label: "Recurrent networks" }} next={{ href: "/learn/attention-and-transformers/soft-look-up", label: "Looking something up, softly" }} />
    </article>
  );
}
