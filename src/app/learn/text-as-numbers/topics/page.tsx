import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import Tp from "@/data/more/topics.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TopicsLab } from "@/components/labs/TopicsLab";

export const metadata = {
  title: "What are these texts about? — Manifold",
  description:
    "Topic models: split a table of words into topics that only add up. Found in ten thousand forum posts without labels, compared with the real groups, with LDA and with k-means, and one topic that turned out to be a single person.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type K = { top: string[][]; share: number[][]; nmi: number; mixed: number; main: number[] };
const D = Tp as unknown as { posts: number; words: number; k: Record<string, K>; "k-means": number; lda: number };
const odd = D.k["10"].top.findIndex((t) => t.includes("chastity")), one = D.k["20"].top.findIndex((t) => t.includes("chastity"));
const codeTopics = `import numpy as np
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import CountVectorizer

texts = ["the soup was hot and the bread fresh",
         "fresh bread and hot soup again",
         "rain and wind all day",
         "more rain tomorrow and strong wind",
         "hot soup on a day with rain and wind",
         "bread soup and more bread"]
count = CountVectorizer(stop_words="english")
table = count.fit_transform(texts).toarray()
words = count.get_feature_names_out()

model = NMF(n_components=2, random_state=0, max_iter=1000)
# how much of each topic is in a text
parts = model.fit_transform(table)
# how much each word belongs to a topic
for t, topic in enumerate(model.components_):
    print("topic", t, [words[i] for i in np.argsort(-topic)[:4]])
print(np.round(parts / parts.sum(1, keepdims=True), 2))`;
const outTopics = `topic 0 ['bread', 'soup', 'hot', 'fresh']
topic 1 ['rain', 'wind', 'day', 'strong']
[[0.98 0.02]
 [0.98 0.02]
 [0.   1.  ]
 [0.   1.  ]
 [0.22 0.78]
 [1.   0.  ]]`;

export default function TopicsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>What are these texts about?</>}
        intro={<>Ten thousand messages, and nobody has sorted them. What do people talk about here? Find out without reading a single one.</>}
      />

      <div className="lesson">
        <h2>Directions you can&rsquo;t read</h2>
        <p>
          <Link href={`${R}/squeezing`} style={link}>Squeezing the table</Link> gave you a few directions instead of thousands of words. They&rsquo;re good for comparing. But try to read one. It says something like &ldquo;+0.4 hockey, &minus;0.3 windows, +0.2 god&rdquo;. What does <em>minus windows</em> mean? Nobody writes minus three words.
        </p>
        <p>So let&rsquo;s forbid the minus. Then a text can only be put together from parts that <strong>add up</strong>:</p>
        <p style={{ textAlign: "center", fontSize: "1.08rem" }}>this post = 0.7 &times; hockey + 0.2 &times; &ldquo;thanks in advance&rdquo; + 0.1 &times; travel</p>
        <p>
          Each part is a list of words with weights. We call it a <strong>topic</strong>. Nobody tells the computer what the topics are. It only gets the table and the number of topics, and it looks for the two small tables that rebuild the large one best:
        </p>
        <MathBlock>{r`\underbrace{X}_{\text{posts} \times \text{words}} \approx \underbrace{W}_{\text{posts} \times \text{topics}} \cdot \underbrace{H}_{\text{topics} \times \text{words}}, \qquad W \ge 0,\ H \ge 0`}</MathBlock>
        <p>The method is called non-negative matrix factorisation, or NMF. Here it is with six sentences and two topics:</p>
        <CodeBlock setup={""} fromScratch={codeTopics} />
        <CodeOutput>{outTopics}</CodeOutput>
        <p>Food and weather. And the fifth sentence, about hot soup on a rainy day, is mostly weather with some food in it. That&rsquo;s the difference to sorting into groups: a text may have several topics.</p>

        <h2>Now with the forum</h2>
        <PredictPrompt
          accent={BLUE}
          prompt={<>{big(D.posts)} posts from twenty groups. You ask for ten topics and look at their words. What will you find?</>}
          options={["Ten clear subjects", "Clear subjects, and some that are only a way of talking", "Ten random lists of words"]}
          nudge="Locked in. Read the words of the topics in the lab."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the hockey group with ten topics, then at encryption and at medicine. Which of them has a topic of its own? What changes with twenty?</>}
          insight={<>Hockey, religion, encryption, hard disks: these come out by themselves. Medicine has no topic of its own even with twenty. And several &ldquo;topics&rdquo; are only manners, such as &ldquo;thanks, advance, help&rdquo;. They&rsquo;re in every group.</>}
        >
          <TopicsLab />
        </LabFrame>

        <h2>One topic was a person</h2>
        <p>
          With every number of topics I tried, one of them was led by these words: <em>{D.k["20"].top[one].slice(0, 4).join(", ")}</em>. A discussion about philosophy? No. It&rsquo;s the motto that one writer had put under all of their messages. The computer looked for words that turn up together, and nothing turns up together more reliably than a signature.
        </p>
        <p>
          It&rsquo;s the main topic of {big(D.k["20"].main[one])} posts. The computer has done nothing wrong. But if you&rsquo;d only looked at a chart of topics, you&rsquo;d have reported a debate that never took place. So <strong>read a few posts of every topic</strong> before you give it a name.
        </p>

        <h2>How good are the topics?</h2>
        <p>
          The forum has real groups, so we can check. The number below is 0 if topics and groups have nothing to do with each other, and 1 if they match perfectly.
        </p>
        <Facts
          head={["Method", "Agrees with the real groups", "Posts without a main topic"]}
          nums={[1, 2]}
          rows={[
            ["NMF, 5 topics", D.k["5"].nmi.toFixed(2), share(D.k["5"].mixed)],
            ["NMF, 10 topics", D.k["10"].nmi.toFixed(2), share(D.k["10"].mixed)],
            ["NMF, 20 topics", D.k["20"].nmi.toFixed(2), share(D.k["20"].mixed)],
            ["LDA, 20 topics", D.lda.toFixed(2), "–"],
            ["k-means, 20 groups", D["k-means"].toFixed(2), "–"],
          ]}
        />
        <p>
          If you want to <em>sort</em> the posts, plain k-means does it a little better. That&rsquo;s no surprise: it has to put each post into exactly one group, and that&rsquo;s how the forum works. Topics are for the other question, <em>what&rsquo;s in here?</em> The more of them you allow, the more posts are mixtures.
        </p>

        <h2>The same idea, told with dice</h2>
        <p>
          The famous relative is called <strong>LDA</strong>, latent Dirichlet allocation. It tells a story about how a text comes about. Each topic is a loaded die with words on its sides. Each text has a die of its own, with topics on its sides. For every word, the writer first rolls a topic, then a word from that topic.
        </p>
        <p>
          Then it works backwards: which dice would most likely have produced these texts? The answer has the same form as before, only with proper probabilities. In everyday use, both give similar topics, and NMF is faster.
        </p>

        <Callout color={BLUE} title={<>How many topics?</>}>
          There&rsquo;s no right number. Few topics are broad, many are narrow, and beyond some point they split hairs. Try three sizes, read the words, and take the one that helps you with your question.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Why does NMF forbid negative numbers?", options: ["It makes the program faster", "So that topics can only add up, which makes them readable", "Word counts can’t be computed otherwise"], answer: 1, explain: "Without a minus, a text is a sum of parts. Each part is a list of words that belong together. With a minus, parts would cancel each other out, and nobody could read them." },
            { q: "A topic is led by “best, regards, sent, phone”. What have you probably found?", options: ["People writing about phones", "The last line of many mails", "An error in the method"], answer: 1, explain: "Words that always turn up together form a topic, whatever the reason. Remove signatures and standard phrases before you start, and read some of the texts." },
            { q: "You need each customer letter in exactly one folder. What do you take?", options: ["A topic model", "A grouping such as k-means, or a classifier if you have labels", "Edit distance"], answer: 1, explain: "Topic models give mixtures. If every letter must go to one place, use a method that decides. With a few hundred labelled letters, a classifier will beat both." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Squeezing the table", href: `${R}/squeezing` }, { label: "k-Means", href: "/learn/k-means" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/squeezing", label: "Squeezing the table" }} next={{ href: "/learn/text-as-numbers/predicting-neighbours", label: "Predicting the neighbours" }} />
    </article>
  );
}
