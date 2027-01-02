import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SMALL_WORLD_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WindowLab } from "@/components/labs/WindowLab";

export const metadata = {
  title: "You know a word by its neighbours — Manifold",
  description:
    "You've never heard of a glorp, but after three sentences you know it's a drink. Words that are used in the same places mean similar things, and that can be counted. How a window turns a text into a table of neighbours, and what the size of the window changes.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const N = facts.vectors.near as Record<string, string[]>;
const N1 = facts.vectors.near_window1 as Record<string, string[]>;
const codeNear = `def neighbours(word, reach):
    """Which words stand near this one, at most reach places away, and how often?"""
    counts = Counter()
    for sentence in sentences:
        for i, w in enumerate(sentence):
            if w != word:
                continue
            start = max(0, i - reach)
            counts.update(sentence[start:i])               # the words before it
            counts.update(sentence[i + 1 : i + 1 + reach])  # the words after it
    return counts

print(len(sentences), "sentences, for example:")
for sentence in sentences[:3]:
    print("  ", " ".join(sentence))

for word in ["coffee", "tea", "cook"]:
    print(word, neighbours(word, 2).most_common(6))`;
const outNear = `3000 sentences, for example:
   a hot coffee on a cold day
   the cook drinks the juice
   a guest waits in the garden
coffee [('a', 463), ('the', 271), ('on', 160), ('pours', 143), ('into', 143), ('drinks', 128)]
tea [('a', 487), ('the', 250), ('on', 183), ('drinks', 129), ('pours', 121), ('into', 121)]
cook [('the', 980), ('drinks', 133), ('pours', 128), ('a', 126), ('waits', 126), ('in', 126)]`;

export default function NeighboursPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>You know a word by its neighbours</>}
        intro={<>&ldquo;She drank a hot <em>glorp</em>.&rdquo; &ldquo;Another cup of <em>glorp</em>, please.&rdquo; &ldquo;The <em>glorp</em> had gone cold.&rdquo; Nobody explained anything to you, and you know what a glorp is.</>}
      />

      <div className="lesson">
        <h2>Where a word stands says what it means</h2>
        <p>
          You didn&rsquo;t look anything up. You noticed that <em>glorp</em> stands where <em>coffee</em> could stand: after <em>drank</em>, after <em>cup of</em>, near <em>hot</em>. Words that can take each other&rsquo;s place tend to mean similar things.
        </p>
        <p>
          In linguistics that&rsquo;s an old idea, from the 1950s. For us it&rsquo;s a gift, because <strong>places can be counted</strong>. You don&rsquo;t need a dictionary, only a lot of text. For each word, count who stands near it. Then compare those counts.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>In a few sentences about a café, you count the neighbours of <em>coffee</em>, <em>tea</em> and <em>car</em>. <em>Coffee</em> and <em>tea</em> never stand in the same sentence. Will their lists of neighbours be similar?</>}
          options={["No, they never meet", "Yes, because the same words stand around both"]}
          nudge="Locked in. Compare the lists in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Count the neighbours of <em>coffee</em>, then of <em>tea</em>, then of <em>car</em>. What do they share? Now make the window smaller, down to one word on each side, and larger, up to five. What changes in the shared list?</>}
          insight={<>With a window of 2, <em>coffee</em> and <em>tea</em> share seven neighbours, among them <em>pours</em>, <em>hot</em> and <em>drinks</em>, although the two never meet. <em>Coffee</em> and <em>car</em> share only <em>the</em>. With a window of 1, <em>pours</em> and <em>drinks</em> drop out and <em>hot</em> stays. The wider the window, the more it
            collects about the scene, and the less about the word itself.</>}
        >
          <WindowLab />
        </LabFrame>

        <h2>The table of neighbours</h2>
        <p>
          Do this for every word at once, and you get a square table. Each word has a row and a column, and in the field stands how often the two were neighbours. The row of <em>coffee</em> is now a description of <em>coffee</em>: a list of numbers that says who keeps it company. And two rows can be compared, by{" "}
          <Link href={`${R}/the-angle`} style={link}>angle</Link>, like two texts.
        </p>
        <p>
          The width of the window is up to you. It decides what &ldquo;similar&rdquo; will mean. Here are the nearest words from {big(facts.vectors.posts)} real forum messages, once with a window of 4 and once with only the direct neighbours:
        </p>
        <Facts head={["Word", "Window of 4 words", "Only the word next to it"]} rows={["hockey", "doctor", "good"].map((w) => [<strong key={w}>{w}</strong>, N[w].slice(0, 5).join(", "), N1[w].slice(0, 5).join(", ")])} />
        <p>
          Read the first row. The wide window finds words from the same <em>subject</em>: the league, the teams, the playoffs. The narrow one finds words that could <em>take its place</em>: basketball, baseball, football. Neither is wrong. For search and topics you want the first, for replacing words the second.
        </p>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codeNear} />
        <CodeOutput>{outNear}</CodeOutput>
        <p>
          This is a small made-up language with 29 words and 3,000 sentences, so that everything runs in a second. <em>Coffee</em> and <em>tea</em> have nearly the same list, and <em>cook</em> has another one. But look at the top places: <em>a</em> and <em>the</em> win everywhere. They stand next to everybody. The next page deals
          with that.
        </p>

        <Callout color={BLUE} title="Opposites are neighbours too">
          <p style={{ marginBottom: 0 }}>
            Look at the last row of the table: next to <em>good</em> stands <em>bad</em>. That&rsquo;s no mistake. &ldquo;The soup was good&rdquo;, &ldquo;the soup was bad&rdquo;: the two stand in exactly the same places. This method finds words that are <em>used</em> alike. Whether they mean the same or the opposite, it can&rsquo;t say.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/one-meaning", label: "Two words, one meaning" }} next={{ href: "/learn/text-as-numbers/surprising-pairs", label: "How surprising is this pair?" }} />
    </article>
  );
}
