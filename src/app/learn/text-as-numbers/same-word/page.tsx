import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { SameWordLab } from "@/components/labs/SameWordLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "When are two words the same? — Manifold",
  description:
    "Coffee, coffee and coffees: one column or three? Lowercase, stems, dictionary forms and stop words, what each of them joins by mistake, and a measurement that surprises most people: on 7,532 unseen messages none of it changes much.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.cut;
const S = F.score as Record<string, (number)[]>;

const codeSame = `words = ["Coffee", "coffee", "coffees", "wait", "waited", "waiting", "bus", "was"]

def cut_ending(word):
    """A very simple stemmer: take off the first ending that fits."""
    for ending in ["ing", "ed", "s"]:
        if word.endswith(ending) and len(word) - len(ending) >= 2:
            return word[: -len(ending)]
    return word

for word in words:
    low = word.lower()
    print(f"{word:8} -> {low:8} -> {cut_ending(low)}")

before = len(set(words))
after = len({cut_ending(word.lower()) for word in words})
print("columns before:", before, " after:", after)`;
const outSame = `Coffee   -> coffee   -> coffee
coffee   -> coffee   -> coffee
coffees  -> coffees  -> coffee
wait     -> wait     -> wait
waited   -> waited   -> wait
waiting  -> waiting  -> wait
bus      -> bus      -> bu
was      -> was      -> wa
columns before: 8  after: 4`;

export default function SameWordPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>When are two words the same?</>}
        intro={<><em>Coffee</em> at the start of a sentence, <em>coffee</em> in the middle, two <em>coffees</em> to go. To you that&rsquo;s one word. In a table of counts it&rsquo;s three columns that know nothing of each other.</>}
      />

      <div className="lesson">
        <h2>Joining words shares what was learned</h2>
        <p>
          Suppose the training reviews praise <em>coffee</em> forty times and <em>coffees</em> only once. If the two are separate columns, the model knows almost nothing about <em>coffees</em>. If you join them, every sentence about one also teaches it about the other. That&rsquo;s the reason for joining, and
          it matters most when you have few texts.
        </p>
        <p>There are three usual ways to do it, from careful to rough:</p>
        <ul>
          <li><strong>Lowercase everything.</strong> <em>Coffee</em> and <em>coffee</em> become one. It costs nothing.</li>
          <li><strong>Look up the dictionary form</strong>, called the <em>lemma</em>. <em>Mice</em> becomes <em>mouse</em>, <em>better</em> becomes <em>good</em>. You need a dictionary for the language, and time to look things up.</li>
          <li><strong>Cut off the ending</strong>, called <em>stemming</em>. <em>Waited</em> and <em>waiting</em> both become <em>wait</em>. It needs only a list of rules, and it knows nothing about meaning.</li>
        </ul>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You cut endings by rule. Which pair ends up in the same column, although it shouldn&rsquo;t?</>}
          options={["mouse and mice", "universe and university", "good and better"]}
          nudge="Locked in. Switch to the stems in the lab and look for red boxes."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with the words as written and switch to lowercase. One box turns red: which one, and why? Then try the stems. Find the four mistakes, and find a word that still stands alone although it has relatives.</>}
          insight={<>Lowercase joins <em>US</em> with <em>us</em>. Cutting endings also joins <em>universe</em> with <em>university</em>, <em>busy</em> with <em>business</em> and <em>past</em> with <em>paste</em>, and it never brings <em>mice</em> to <em>mouse</em>. The dictionary gets all of those right. It still can&rsquo;t
            tell <em>US</em> from <em>us</em>, because the difference was in the capital letters, and they&rsquo;re gone.</>}
        >
          <SameWordLab />
        </LabFrame>

        <h2>So what does it bring? Measured</h2>
        <p>
          I trained the same simple model four times on {big(F.train)} forum messages, and let it sort {big(F.test)} new ones into 20 forums. Only the treatment of the words changed. Columns are words that came up in at least two training messages.
        </p>
        <Facts head={["Words", "Columns", "Sorted correctly"]} nums={[1, 2]} rows={["as written", "lowercase", "without stop words", "stems"].map((k) => [k, big(S[k][1]), share(S[k][0], 1)])} />
        <p>
          The table got {share(1 - S.stems[1] / S["as written"][1])} smaller with stems. The score hardly moved. All four results lie within {((S.stems[0] - S["as written"][0]) * 100).toFixed(1)} points, and with {big(F.test)} test messages, chance alone moves a score by about one point either way. So take
          lowercase, because it&rsquo;s free. Don&rsquo;t spend a week on anything finer before you&rsquo;ve measured that it helps <em>your</em> job.
        </p>

        <h2>Stop words: careful with that list</h2>
        <p>
          Many recipes throw out the most common words first, such as <em>the</em>, <em>and</em> and <em>of</em>. They&rsquo;re called <strong>stop words</strong>. The usual English list has {F.stop_words} of them, and they make up {share(F.stop_share)} of all the words in our messages. That&rsquo;s a big saving,
          and for topics it does no harm.
        </p>
        <p>
          But read the list before you use it. It contains <strong>{F.negations_in_stop.filter((w) => w !== "nor").join(", ")}</strong>. Take those out, and &ldquo;the soup was not good&rdquo; becomes &ldquo;soup good&rdquo;. A model that&rsquo;s supposed to find unhappy guests has just lost its best clue. On the page about{" "}
          <Link href={`${R}/rare-words`} style={link}>rare words</Link> you&rsquo;ll see a gentler way: common words stay in, but count for little.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeSame} />
        <CodeOutput>{outSame}</CodeOutput>
        <p>
          Three lines of rules join what belongs together, and also turn <em>bus</em> into <em>bu</em> and <em>was</em> into <em>wa</em>. The stems don&rsquo;t have to be real words. They only have to be the same for the same word, and different for different ones. Real stemmers have dozens of rules, and they still make
          mistakes of this kind.
        </p>

        <Callout color={BLUE} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Would you remove stop words and stem?&rdquo; A good answer: &ldquo;It depends on the job. For topics it makes the table smaller and hardly changes the score. For opinions I&rsquo;d keep words like <em>not</em>. And if the model uses pieces of words, as transformers do, I wouldn&rsquo;t do either.&rdquo;
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/tokens", label: "Tokens: what’s one word?" }} next={{ href: "/learn/text-as-numbers/spellings", label: "How far apart are two spellings?" }} />
    </article>
  );
}
