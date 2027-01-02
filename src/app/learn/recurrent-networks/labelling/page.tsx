import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SplitLab } from "@/components/labs/SplitLab";

export const metadata = {
  title: "Labelling every step — Manifold",
  description:
    "One label for every letter or word, and labels that have to fit together: a trained network against a plain list of words, the best split by dynamic programming, and what happens when the two work together. Measured on 36,000 letters of new posts.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.spaces as unknown as Record<string, number> & Record<string, { mean: number; starts: number[]; size: number }>;
const one = (v: number) => share(v, 1);
const X = facts.mix;
const codeSplit = `from math import log

counts = {"the": 500, "men": 20, "me": 60, "at": 150, "work": 40, "a": 300, "two": 25, "t": 1, "or": 80, "no": 60, "where": 30, "nowhere": 3, "now": 50, "here": 45}
total = sum(counts.values())

def best_split(text):
    best = [0.0]                                    # best[i]: the best sum for the first i letters
    last = [0]                                      # and where the last word of it begins
    for i in range(1, len(text) + 1):
        options = []
        for j in range(i):
            word = text[j:i]
            if word in counts:
                options.append((best[j] + log(counts[word] / total), j))
        score, start = max(options, default=(-1e9, 0))
        best.append(score)
        last.append(start)
    words, i = [], len(text)
    while i > 0:                                    # walk back from the end
        words.insert(0, text[last[i]:i])
        i = last[i]
    return words

for text in ["themenatwork", "nowhere"]:
    print(text, "->", best_split(text))`;
const outSplit = `themenatwork -> ['the', 'men', 'at', 'work']
nowhere -> ['nowhere']`;

export default function LabellingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Labelling every step</>}
        intro={<>A network marks where words end and writes &ldquo;kuber netes&rdquo;. Each of its answers looked reasonable. Together they make nonsense. Who checks whether the answers fit together?</>}
      />

      <div className="lesson">
        <h2>One answer for each step</h2>
        <p>
          Marking where words end is one of many jobs with a label for every step. Is this word a name, a place, a date? Is this moment of a recording speech or noise? Is this base of a DNA string part of a gene? Put a small layer on every state, usually of a network that <Link href={`${R}/both-ways`} style={link}>reads both ways</Link>, and you have a labeller.
        </p>
        <p>
          Each label is chosen on its own. The network looks at the state for letter 7 and decides, then at the state for letter 8 and decides again. It never asks whether the two decisions go together.
        </p>
        <p>
          That can go wrong. Nobody told the network that what lies between two marks should be a <em>word</em>. So it writes &ldquo;put the menat work&rdquo;, and it doesn&rsquo;t mind.
        </p>

        <h2>The rival that knows words</h2>
        <p>
          Here&rsquo;s a completely different way. Take the training posts and count how often each word comes up. For a text without spaces, look for the split whose words are, all together, the <strong>most likely</strong> ones:
        </p>
        <MathBlock>{String.raw`\max_{\text{all splits}}\ \sum_{\text{words}} \log\frac{\text{count of the word}}{\text{count of all words}}`}</MathBlock>
        <p>
          A text of 40 letters can be cut in <M>{"2^{39}"}</M> ways, 550 billion. But you needn&rsquo;t try them. The best split of the first 20 letters ends with <em>some</em> last word, and what stands before it must be the best split of the letters before. So go from left to right and keep the best for each length. You know this trick as <Link href="/learn/programming-and-algorithms" style={link}>dynamic programming</Link>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A network with {big(S.both.size)} weights that reads both ways, against a list of words with their counts. Who puts more spaces in the right place?</>}
          options={["The network, by a lot", "The network, by a little", "The word list"]}
          nudge="Locked in. The table is under the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the examples. What kind of mistake does the list make, and what kind does the network make? Then type a name that isn&rsquo;t in any dictionary, between ordinary words.</>}
          insight={<>The list never leaves a strange piece behind if it can avoid it, but it fails at words it doesn&rsquo;t know: &ldquo;the cars park ed here&rdquo;. The network has no idea what a word is and joins or cuts by habit: &ldquo;put the menat work&rdquo;. Together, they get &ldquo;my&rdquo; split off from the unknown neighbour, which neither the list nor the network managed cleanly on its own.</>}
        >
          <SplitLab />
        </LabFrame>

        <h2>Measured on new posts</h2>
        <Facts
          head={["Method", "F1"]}
          nums={[1]}
          rows={[
            ["count what happens around 3 letters on each side", one(S["count 3 3"])],
            ["the network from the lab, reading both ways", one(X.network)],
            ["the word list, best split", one(X.list)],
            ["both together", one(X.both)],
          ]}
        />
        <p>
          The list wins clearly over the network: it makes 2.6 mistakes where the network makes 7.4. And together they&rsquo;re only a hair better than the list alone. (How much the network should count, {X.k}, was chosen on other posts.)
        </p>
        <p>
          Why does the network lose? It has to find out from letters what the list simply <em>knows</em>: which strings are words. From {big(24000 * 48)} letters it learned a good part of that, but never all of it. If you know something for certain, build it in. Don&rsquo;t make a network discover it.
        </p>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeSplit} />
        <CodeOutput>{outSplit}</CodeOutput>
        <p>&ldquo;Nowhere&rdquo; is rare here, only 3 of {big(1364)}. Still it beats &ldquo;no where&rdquo; and &ldquo;now here&rdquo;, because one rare word costs less than two common ones.</p>

        <h2>Labels that fit together</h2>
        <p>
          The idea behind the joint version is general. The network gives a <em>score</em> for each label at each step. A second table gives a score for each <em>pair of neighbouring labels</em>: &ldquo;a name that goes on&rdquo; may follow &ldquo;a name that begins&rdquo;, but never &ldquo;no name&rdquo;. Then you look for the whole row of labels with the best sum, with the same left-to-right trick.
        </p>
        <p>
          If the second table is learned together with the network, it&rsquo;s called a <strong>CRF</strong>, a conditional random field. It was for years the standard for finding names in texts. With large transformers it brings little, because their answers fit together by themselves most of the time.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>95% of all words in a text aren&rsquo;t names. A labeller has 95% of all labels right. What do you say?</>,
              options: ["Very good", "It may have found not a single name", "It has found half of the names"],
              answer: 1,
              explain: <>Always answering &ldquo;no name&rdquo; gives 95%. Count found names instead: precision, recall and F1, and count a name only if <em>all</em> of its words are marked.</>,
            },
            {
              q: <>When would you expect the network to beat the word list?</>,
              options: ["On texts full of new names, slang and typing mistakes", "On short texts", "Never"],
              answer: 0,
              explain: <>Where the list has nothing to look up, habits about letters help: which combinations begin a word, which end one. That&rsquo;s where the hair of a gain came from.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="The rule behind it">
          <p style={{ marginBottom: 0 }}>
            Before you train a sequence model, write down what you already know for sure: lists, formats, rules. Then ask what&rsquo;s left for the model to learn. Often it&rsquo;s much less than you thought.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Reading both ways", href: `${R}/both-ways` }, { label: "Dynamic programming", href: "/learn/programming-and-algorithms" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/both-ways", label: "Reading both ways" }} next={{ href: "/learn/recurrent-networks/best-path", label: "The best path through the labels" }} />
    </article>
  );
}
