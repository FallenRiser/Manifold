import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Facts } from "@/components/textDraw";
import { WebWalkLab } from "@/components/labs/WebWalkLab";

export const metadata = {
  title: "Who matters? — Manifold",
  description:
    "PageRank: a node is important if important nodes point to it. The endless random walk, the equation it settles into, a page by hand, dead ends and traps, and why it's an eigenvector you find by simply clicking on.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeRank = `import numpy as np

links = {"A": "BC", "B": "C", "C": "A"}
names = list(links)
step = np.zeros((3, 3))                      # step[to, from]
for j, page in enumerate(names):
    for target in links[page]:
        step[names.index(target), j] = 1 / len(links[page])
print(step)

share = np.array([1.0, 0, 0])                # the reader starts at A
for click in range(1, 31):
    share = step @ share
    if click in (1, 2, 3, 10, 30):
        print(click, share.round(3))

values, vectors = np.linalg.eig(step)
v = vectors[:, values.real.argmax()].real
print("eigenvector:", (v / v.sum()).round(3))`;
const outRank = `[[0.  0.  1. ]
 [0.5 0.  0. ]
 [0.5 1.  0. ]]
1 [0.  0.5 0.5]
2 [0.5 0.  0.5]
3 [0.5  0.25 0.25]
10 [0.406 0.188 0.406]
30 [0.4 0.2 0.4]
eigenvector: [0.4 0.2 0.4]`;

export default function WhoMattersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Core idea"]}
        title={<>Who matters?</>}
        intro={<>Somebody clicks from page to page without a plan, for ever. On which page will you find them most often? That question once turned the web upside down.</>}
      />

      <div className="lesson">
        <h2>Counting links isn&rsquo;t enough</h2>
        <p>
          Which page of the web is important? The first idea: the one with the most links pointing to it. But anybody can set up a thousand pages that all link to their shop. So not every link should count the same. A link from an important page should count more.
        </p>
        <p>
          That sounds like a circle: to know who&rsquo;s important, you need to know who&rsquo;s important. A walk gets you out of it.
        </p>

        <h2>The bored reader</h2>
        <p>
          Imagine a reader who clicks on a random link of the current page, then on a random link of the next one, and never stops. After a long time, note how large a share of the time they spend on each page. That share is the importance. A page gets a lot of visits if many pages lead to it, or if a few much-visited ones do.
        </p>
        <PredictPrompt
          accent={CORAL}
          prompt={<>In the small web of the lab, four pages link to C. C itself has only one link, to A. Nobody else links to A. How important is A?</>}
          options={["Hardly at all, it has only one link", "Nearly as important as C", "The least important of all"]}
          nudge="Locked in. Let the reader click twenty times in the lab."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Click once at a time and watch the shares move. When do they settle? Then try the web with &ldquo;two that only link each other&rdquo; and set the chance of giving up to 0.</>}
          insight={<>After about twenty clicks, hardly anything changes, although the reader goes on clicking for ever. Page A gets nearly as much as C, because C hands everything it has to A. One link from the right page is worth more than three from others.</>}
        >
          <WebWalkLab />
        </LabFrame>

        <h2>By hand</h2>
        <p>Three pages. A links to B and C, B links to C, C links to A. When the shares have settled, as much must arrive at each page as was there before:</p>
        <ol>
          <li><strong>Into A</strong> comes everything from C: <M>{r`a = c`}</M>.</li>
          <li><strong>Into B</strong> comes half of A: <M>{r`b = a/2`}</M>.</li>
          <li><strong>Into C</strong> comes half of A and all of B: <M>{r`c = a/2 + b = a`}</M>. That fits the first line.</li>
          <li><strong>Together they make 1:</strong> <M>{r`a + a/2 + a = 1`}</M>, so <M>{r`a = 0.4`}</M>, <M>{r`b = 0.2`}</M> and <M>{r`c = 0.4`}</M>.</li>
        </ol>
        <p>
          Written as a table, that&rsquo;s <M>{r`\mathbf p = S\,\mathbf p`}</M>: the shares are an <Link href="/learn/math-foundations/eigenvectors" style={link}>eigenvector</Link> of the step table, with the eigenvalue 1. And you don&rsquo;t need to solve anything. Click on, and you get there by yourself:
        </p>
        <CodeBlock setup={""} fromScratch={codeRank} />
        <CodeOutput>{outRank}</CodeOutput>

        <h2>Two problems, one repair</h2>
        <ul>
          <li><strong>Dead ends.</strong> A page without links swallows the reader. Everything ends up there and stays.</li>
          <li><strong>Traps.</strong> Two pages that only link to each other never let anybody out again. In the end they have it all.</li>
        </ul>
        <p>
          The repair is human: now and then the reader gets bored, closes the page and opens any other one. With the chance <M>{r`d`}</M> they go on clicking, otherwise they jump:
        </p>
        <MathBlock>{r`p_j = \frac{1 - d}{n} + d \sum_{i \to j} \frac{p_i}{\text{links of } i}, \qquad d = 0.85`}</MathBlock>
        <p>
          Now every page can be reached from everywhere, and the shares always settle to the same values, wherever you start. This is <strong>PageRank</strong>, the idea Google began with in 1998.
        </p>

        <h2>Where it lives on</h2>
        <Facts
          head={["You jump back to", "And you learn"]}
          rows={[
            ["any page, all alike", "who matters in general"],
            ["always the same person", "who matters to this person: friends, friends of friends, and those in between. The basis of many recommendations"],
            ["the nodes whose label you know", "a label for all others, a good rival for networks"],
          ]}
        />
        <Callout color={CORAL} title={<>You&rsquo;ll meet this walk again</>}>
          Averaging over neighbours, again and again, is what every layer of a <Link href={`${R}/averaging-fairly`} style={link}>graph network</Link> does. Without the jump back, everything ends up the same everywhere. That&rsquo;s the reason why <Link href={`${R}/all-the-same`} style={link}>everybody ends up the same</Link>, and jumping back is one of the cures.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "Pages A and B link only to each other. The reader never gets bored. What share does A have in the long run?", options: ["All of it", "It swings between everything and nothing, or half on average", "None"], answer: 1, explain: "Starting at A, the reader is at A after every even number of clicks and at B after every odd one. On average it’s half each. With some boredom, the swinging dies out." },
            { q: "A page gets one single link. When can it still be important?", options: ["Never", "If the link comes from an important page that links to few others", "If it links to many pages itself"], answer: 1, explain: "It receives the sender’s share, divided by the number of the sender’s links. A large share from somebody with only one link is worth a lot." },
            { q: "Why does the reader jump to a random page now and then?", options: ["So that dead ends and traps don’t swallow everything", "To make the calculation faster", "Real readers never do that"], answer: 0, explain: "With the jumps, every page can be reached from every other one. Then the shares settle, always to the same values." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Eigenvalues and eigenvectors", href: "/learn/math-foundations/eigenvectors" }, { label: "The Markov property", href: "/learn/markov-decision-processes/the-markov-property" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs", label: "When rows aren't separate" }} next={{ href: "/learn/networks-on-graphs/no-first-node", label: "The order of the nodes breaks things" }} />
    </article>
  );
}
