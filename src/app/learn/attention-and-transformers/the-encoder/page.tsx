import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { WhoSeesLab } from "@/components/labs/WhoSeesLab";

export const metadata = {
  title: "The encoder — Manifold",
  description:
    "A stack of blocks without a cover, in which every word sees the whole text in both directions. What comes out, how to get one answer from it, how BERT was trained by hiding words, and when an encoder is the better and cheaper choice.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function TheEncoderPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>The encoder</>}
        intro={<>Some jobs need no writing at all. Is this message spam? Which words are names? For them, half a transformer is enough: the half that only reads.</>}
      />

      <div className="lesson">
        <h2>All the parts are on the table</h2>
        <p>You&rsquo;ve met every piece. Put together, they make the first of three machines:</p>
        <ol>
          <li>Each word (or <Link href="/learn/text-as-numbers/pieces-of-words" style={link}>piece of a word</Link>) becomes its <Link href="/learn/text-as-numbers/the-embedding-layer" style={link}>vector</Link>, plus a <Link href={`${R}/waves`} style={link}>mark for its place</Link>.</li>
          <li>A block: norm, <Link href={`${R}/several-heads`} style={link}>attention with several heads</Link>, add. Norm, <Link href={`${R}/the-other-half`} style={link}>small network</Link>, add.</li>
          <li>The same again, L times, each time with weights of its own.</li>
          <li>One last norm.</li>
        </ol>
        <p>
          What goes in is one vector for each word, and what comes out is one vector for each word. The difference: at the start, &ldquo;bank&rdquo; has the same vector in every text. At the end, it has one that knows about the river or the money around it.
        </p>
        <p>There&rsquo;s <strong>no cover</strong>. Every word may look in both directions. That&rsquo;s what makes it an <strong>encoder</strong>.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>There are three kinds of looking in a full transformer. In which of them must something be covered?</>}
          options={["In all three", "Only where a text looks at itself while it’s being written", "Only where the writer looks at the reader"]}
          nudge="Locked in. The lab shows all three."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the three kinds and click on the rows. For each &ldquo;no&rdquo;, say why it has to be one. For the third kind, say why there isn&rsquo;t any.</>}
          insight={<>The reader sees everything, because its text is finished. The writer sees only what it has written: 10 of 16 pairs are open. And when the writer looks across at the reader, all is open again, because the English sentence was there from the start. This page is about the first kind, the next two pages are about the others.</>}
        >
          <WhoSeesLab />
        </LabFrame>

        <h2>From many vectors to one answer</h2>
        <p>For a label on <em>every word</em>, put a small layer on each output vector. For <em>one</em> answer about the whole text, there are two common ways:</p>
        <Facts
          head={["Way", "How it works"]}
          rows={[
            ["A word that isn’t one", "Put a special sign in front of the text. It can look at everything like any other word, and nobody cares what it means by itself. Its output vector becomes the summary of the text"],
            ["The mean", "Take the mean of all output vectors. Simple, and often just as good, above all for comparing texts"],
          ]}
        />

        <h2>How it learns without labels: hide a word</h2>
        <p>
          An encoder can&rsquo;t learn by guessing the next word, because it sees the next word. So people hide some instead. Take a text, replace 15% of its words by a blank, and ask the model for them:
        </p>
        <p style={{ fontStyle: "italic" }}>&ldquo;The dog near the ___ behind the kings ___ home.&rdquo;</p>
        <p>
          To fill the gaps, it has to use both sides. That&rsquo;s how <strong>BERT</strong> was trained in 2018, on books and the whole of Wikipedia. Afterwards you take the finished encoder, put a small layer on top, and teach it your own job with a few hundred or a few thousand examples. That was a small revolution, because until then every job needed its own model from scratch.
        </p>

        <h2>Where encoders are at home</h2>
        <ul>
          <li><strong>Sorting:</strong> spam, topic, mood, urgency.</li>
          <li><strong>Marking:</strong> names, dates, amounts of money in a contract.</li>
          <li><strong>Searching:</strong> turn each text into one vector and look for the nearest. The search in many shops and companies works like this.</li>
        </ul>
        <p>
          For all of these, an encoder with 100 million weights often does as well as a chat model a thousand times its size. It answers in milliseconds, and it always gives one of your labels and never an essay.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Can you use an encoder like BERT to write a story, word by word?</>,
              options: ["Yes, that’s what it’s for", "Not sensibly: it learned to fill gaps with text on both sides", "Yes, if you add a cover afterwards"],
              answer: 1,
              explain: <>While writing, there&rsquo;s nothing on the right. It was never trained for that, and a cover put on later puts it in a place it doesn&rsquo;t know. For writing, take a <Link href={`${R}/the-decoder`} style={link}>decoder</Link>.</>,
            },
            {
              q: <>You have 2,000 labelled complaints and want to sort new ones into six departments. What do you compare your encoder with?</>,
              options: ["With nothing, encoders are the standard", "With a bag of words and a straight-line model", "With a larger encoder"],
              answer: 1,
              explain: <>That takes ten minutes and is often close. If the encoder wins by 1%, ask whether that&rsquo;s worth a server. The <Link href="/learn/message-routing-capstone" style={link}>message-routing capstone</Link> goes through exactly this decision.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Reading both ways", href: "/learn/recurrent-networks/both-ways" }, { label: "Borrowing vectors", href: "/learn/text-as-numbers/borrowing-vectors" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/counting-weights", label: "Counting the weights" }} next={{ href: "/learn/attention-and-transformers/the-decoder", label: "The decoder" }} />
    </article>
  );
}
