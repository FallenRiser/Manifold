import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import P from "@/data/more/pieces.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { NewWordLab } from "@/components/labs/NewWordLab";

export const metadata = {
  title: "A vector for a word nobody has seen — Manifold",
  description:
    "Word vectors put together from pieces of three to five letters. Tested on 1,500 hidden words: where it works like magic, where it sends pizza to the piles, and how fastText, word2vec, GloVe and counting are related.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const D = P as unknown as { words: number; "held out": number; pieces: number; "top 10": number; "top 100": number; "middle rank": number; chance: number; "with a relative": [number, number]; without: [number, number] };

export default function UnseenWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>A vector for a word nobody has seen</>}
        intro={<>Your table holds 8,000 words. Then somebody writes &ldquo;motorcycling&rdquo;, and the table shrugs. You don&rsquo;t. You know what it means, because you know its parts.</>}
      />

      <div className="lesson">
        <h2>A table has holes</h2>
        <p>
          All methods so far end in a table: one row of numbers for each word. If a word isn&rsquo;t in it, you have nothing. And there&rsquo;s always a word that isn&rsquo;t in it: a new product, a typing error, a word that your texts happened to use once.
        </p>
        <p>
          In a language like Finnish or Turkish it&rsquo;s much worse. One verb can have hundreds of forms, and most of them turn up only once.
        </p>

        <h2>Give the vectors to the pieces</h2>
        <p>
          So don&rsquo;t give a vector to the word. Give one to every <strong>piece of three, four or five letters</strong>, and let the word be the sum of its pieces. With a mark for the beginning and the end, <em>bike</em> has these:
        </p>
        <p style={{ textAlign: "center", fontSize: "1.05rem" }}>&lt;bi&nbsp;&nbsp; bik&nbsp;&nbsp; ike&nbsp;&nbsp; ke&gt;&nbsp;&nbsp; &lt;bik&nbsp;&nbsp; bike&nbsp;&nbsp; ike&gt;&nbsp;&nbsp; &lt;bike&nbsp;&nbsp; bike&gt;</p>
        <MathBlock>{r`\text{vector(bike)} = \sum_{\text{pieces } g} \text{vector}(g)`}</MathBlock>
        <p>
          Training works as before, only the slope now goes to all pieces of a word at once. So what the network learns about <em>motorcycle</em> also reaches <em>motorcycles</em>, <em>motorcyclist</em> and all their pieces. The method is known as <strong>fastText</strong>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The table has never seen &ldquo;pizza&rdquo;. You add up the vectors of its pieces and look for the nearest words. What comes out?</>}
          options={["Food: bread, cheese, dinner", "Words that look similar: piece, pile", "Nothing at all"]}
          nudge="Locked in. It’s the last word in the lab."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Go through all eleven words, and say before each click where it will land. For which ones were you wrong?</>}
          insight={<>If a word has a relative in the table, it works like magic: motorcycling, encryptable, rebooting. If it hasn&rsquo;t, it goes by looks. &ldquo;Pizza&rdquo; lands near &ldquo;pile&rdquo; and &ldquo;piece&rdquo;, and &ldquo;zebra&rdquo; near &ldquo;hebrew&rdquo;.</>}
        >
          <NewWordLab />
        </LabFrame>

        <h2>Tested on {big(D["held out"])} hidden words</h2>
        <p>
          I took the {big(D.words)} most frequent words of the forum posts and their vectors, and hid {big(D["held out"])} of them. The pieces learned from the rest. Then I put each hidden word together from its pieces and asked: is its true vector among the ten nearest to the result?
        </p>
        <Facts
          head={["Hidden words", "How many", "Among the ten nearest"]}
          nums={[1, 2]}
          rows={[
            ["that have a relative with the same beginning", big(D["with a relative"][1]), share(D["with a relative"][0])],
            ["without one", big(D.without[1]), share(D.without[0])],
            [<strong key="a">all</strong>, <strong key="b">{big(D["held out"])}</strong>, <strong key="c">{share(D["top 10"])}</strong>],
            ["drawn by lot", "", share(D.chance, 1)],
          ]}
        />
        <p>
          {share(D["top 10"])} may look poor. But the choice was among {big(D.words)} words, and by luck you&rsquo;d hit once in 800 tries. It&rsquo;s a good guess where you had none at all. (The real fastText learns from billions of words and does better.)
        </p>

        <Callout color={BLUE} title={<>When it helps, and when it doesn&rsquo;t</>}>
          It helps with endings, compounds, typing errors and languages with many forms. It doesn&rsquo;t with short words, names and borrowed words, because their spelling says nothing about their meaning. For those, only the sentence around them helps, and that&rsquo;s what <Link href="/learn/attention-and-transformers" style={link}>transformers</Link> look at.
        </Callout>

        <h2>Four famous recipes, side by side</h2>
        <p>You&rsquo;ll meet these names everywhere. They&rsquo;re closer to each other than they sound:</p>
        <Facts
          head={["Name", "What it does", "A new word"]}
          rows={[
            [<Link key="a" href={`${R}/squeezing`} style={link}>counting and squeezing</Link>, "count neighbours, ask how surprising they are, keep the main directions", "has no vector"],
            [<Link key="b" href={`${R}/predicting-neighbours`} style={link}>word2vec</Link>, "guess the neighbours of a word, one pair at a time. The reverse, guessing the word from its neighbours, is called CBOW", "has no vector"],
            ["GloVe", "count first, then look for vectors whose products give the logarithm of the counts", "has no vector"],
            [<strong key="d">fastText</strong>, "word2vec, but the vectors belong to pieces", "gets one from its pieces"],
          ]}
        />
        <p>The first three end up with nearly the same information, and which one is best depends more on the text than on the recipe.</p>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Which word would get the best vector from its pieces, if none of them is in the table?", options: ["“kiwi”", "“refuelling”", "“jazz”"], answer: 1, explain: "“refuel”, “fuel” and “-ling” are probably in there somewhere. “kiwi” and “jazz” are short, and their letters tell you nothing about fruit or music." },
            { q: "Why mark the beginning and the end of a word?", options: ["To count the words", "So that “her” as a whole word differs from the “her” in “where”", "It’s needed for the sum"], answer: 1, explain: "The whole word gives the piece “<her>”, and inside “where” it’s just “her”. So they’re two different pieces with two vectors." },
            { q: "Every piece has its own vector. How many words can the table serve?", options: ["As many as it has pieces", "Any word at all, though not always well", "Only the words it was trained on"], answer: 1, explain: "Any word can be cut into pieces. If all its pieces are new, there’s nothing to add up. That gets rare with longer words." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Pieces of words", href: `${R}/pieces-of-words` }, { label: "Predicting the neighbours", href: `${R}/predicting-neighbours` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/wrong-pairs", label: "Learning from wrong pairs" }} next={{ href: "/learn/text-as-numbers/sums-with-words", label: "Sums with words, honestly" }} />
    </article>
  );
}
