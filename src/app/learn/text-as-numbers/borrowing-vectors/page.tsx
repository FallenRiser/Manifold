import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { FewLabelsLab } from "@/components/labs/FewLabelsLab";

export const metadata = {
  title: "Borrowing vectors — Manifold",
  description:
    "You have forty labelled messages and a million unlabelled ones. Learn the words from the million and the job from the forty. When borrowed vectors beat counting, when they don't, and why putting both side by side is usually the best answer.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.use.score as Record<string, number[]>;

export default function BorrowingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>Borrowing vectors</>}
        intro={<>Your boss gives you forty labelled messages and asks for a model that sorts them into twenty forums. Two examples for each. Is that enough? It depends on what you know about words before you start.</>}
      />

      <div className="lesson">
        <h2>Labels are dear, text is free</h2>
        <p>
          Somebody has to read each message and mark it. That costs time and money. Unlabelled text costs nothing, and you usually have heaps of it. Word vectors can be learned from the heap, because the <Link href={`${R}/predicting-neighbours`} style={link}>text is its own teacher</Link>. Then you only need the few labels to learn the job itself.
        </p>
        <p>
          That&rsquo;s the principle behind almost everything in modern language processing: <strong>learn the language from a lot of text without labels, and the job from a few examples.</strong> It&rsquo;s called <em>pretraining</em>. The vectors may come from your own heap or from somebody else&rsquo;s.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>With 2 labelled messages for each forum, vectors beat counting clearly. What happens when you have more than 500 for each?</>}
          options={["The vectors win by even more", "Counting catches up and wins", "They stay equally far apart"]}
          nudge="Locked in. Move the slider in the lab from left to right."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with 2 labelled messages for each forum. Which way is best, and by how much? Then move to 5, 20, 100 and all of them. Where does counting overtake the vectors? And what does the green line do?</>}
          insight={<>With 2 labels, the mean of word vectors sorts 39% correctly and counted words 23%. With 100 the two are level, and with all labels counting is ahead, 70% against 64%. A text squeezed into 100 numbers has lost details that a model could use, once it has seen enough examples. Both side by side are never far from the best, and from 20 labels on they are the best.</>}
        >
          <FewLabelsLab />
        </LabFrame>

        <h2>Why the lines cross</h2>
        <p>
          With two examples for the hockey forum, counting knows perhaps a hundred words that go with hockey. If a new message says <em>goalie</em>, and that word wasn&rsquo;t among them, it means nothing. The vectors know from the unlabelled text that <em>goalie</em> stands near <em>puck</em>. So one example teaches them a whole region.
        </p>
        <p>
          With five hundred examples, counting has seen <em>goalie</em>, <em>puck</em> and a thousand more, and each of them has a weight of its own. The vectors have to do with 100 numbers for everything. What helped at first, that similar words share, now stands in the way of small differences.
        </p>

        <h2>Whose vectors?</h2>
        <ul>
          <li><strong>Your own unlabelled text</strong>, if you have a few million words. The vectors speak the language of your job, with its product names and abbreviations. That&rsquo;s what I did here.</li>
          <li><strong>Somebody else&rsquo;s</strong>, trained on billions of words. They know far more words, but in the sense of the general language. In a hospital, <em>discharge</em> means something else than in the newspaper.</li>
          <li><strong>A sentence model</strong>, if you can afford to run a transformer. It&rsquo;s usually the strongest of the three, and it needs the least work.</li>
        </ul>

        <DecisionPoint
          accent={BLUE}
          question={<>A clinic wants to sort notes from its doctors into 8 kinds. There are 200 labelled notes and 300,000 unlabelled ones, full of abbreviations. Where do you start?</>}
          options={[
            { label: "Counted words with TF-IDF on the 200 notes", verdict: "close", response: <>You need this as a first line to compare with, and it takes an hour. But with 25 examples for each kind, most abbreviations will be missing from the labelled notes. You leave the 300,000 unused.</> },
            { label: "Vectors from the 300,000 notes, put beside TF-IDF", verdict: "best", response: <>The heap speaks exactly this language, abbreviations included. At 25 labels for each kind, our measurement says that both side by side are the best choice. And you still have the counts, so you can read what the model goes by.</> },
            { label: "Ready-made vectors from news articles", verdict: "miss", response: <>Half of the abbreviations won&rsquo;t have a vector, and words like <em>discharge</em> or <em>stool</em> will have the wrong one. You&rsquo;d be borrowing somebody else&rsquo;s language, although you have 300,000 texts in your own.</> },
          ]}
        />

        <Callout color={BLUE} title="A fair comparison">
          <p style={{ marginBottom: 0 }}>
            It&rsquo;s easy to make vectors look good: compare them with a careless count. My first try gave TF-IDF only 6% with two labels, because a few of the labelled messages were empty. With at least 20 known words in every labelled message it reached {share(S["tf-idf"][0])}. If a simple method looks hopeless, first look for your own mistake.
          </p>
        </Callout>

        <Backlinks items={[{ label: "The label budget in the capstone", href: "/learn/message-routing-capstone/the-label-budget" }, { label: "Pretrained embeddings in the capstone", href: "/learn/message-routing-capstone/pretrained-embeddings" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/words-to-sentences", label: "From words to sentences" }} next={{ href: "/learn/text-as-numbers/what-vectors-pick-up", label: "What vectors pick up from us" }} />
    </article>
  );
}
