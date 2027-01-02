import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Le from "@/data/more/lengths.json";
import { big, share } from "@/lib/say";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Facts } from "@/components/textDraw";
import { EmptyPlacesLab } from "@/components/labs/EmptyPlacesLab";

export const metadata = {
  title: "Sentences of different lengths — Manifold",
  description:
    "Padding and masking: why batches are full of empty places, how sorting by length saves 95% of the waste, and how a network that scored 100% drops to guessing because of five empty places it had never seen.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = Le as unknown as { more: number[]; ways: Record<string, { right: number[]; "worst start": number[] }>; "empty places": Record<string, number>; posts: number; length: number[] };
const never = D.ways["the last column, trained without a single empty place"].right, some = D.ways["the last column"].right, own = D.ways["its own last step"].right, E = D["empty places"];
const codeMask = `import numpy as np

lengths = np.array([3, 5, 2])
words = np.array([[4, 7, 2, 0, 0],          # 0 means: nothing here
                  [6, 1, 5, 3, 2],
                  [8, 5, 0, 0, 0]])
mask = np.arange(5) < lengths[:, None]      # True where a word stands
print(mask.astype(int))

# a loss for every place, the empty ones included
loss = np.array([[2.0, 1.0, 3.0, 0.1, 0.1],
                 [1.0, 2.0, 1.0, 2.0, 1.0],
                 [3.0, 2.0, 0.1, 0.1, 0.1]])
print("over all places:   ", round(loss.mean(), 2))
print("only where words are:", round(loss[mask].mean(), 2))

states = np.arange(15).reshape(3, 5)        # stands in for the memory
print("in the last column:", states[:, -1])
print("at its own end:    ", states[np.arange(3), lengths - 1])`;
const outMask = `[[1 1 1 0 0]
 [1 1 1 1 1]
 [1 1 0 0 0]]
over all places:    1.23
only where words are: 1.8
in the last column: [ 4  9 14]
at its own end:     [ 2  9 11]`;

export default function DifferentLengthsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Sentences of different lengths</>}
        intro={<>Thirty-two messages go through the network at once, as one rectangle of numbers. One of them has 4 words, another has 300. What stands in the other 296 places?</>}
      />

      <div className="lesson">
        <h2>A batch is a rectangle</h2>
        <p>
          Computers are fast when they do the same thing to many numbers at once. So we put many sentences into one table, a row for each. But a table has straight edges, and sentences don&rsquo;t. So the short ones get filled up with a word that means <em>nothing here</em>. That&rsquo;s called <strong>padding</strong>.
        </p>
        <p>It sounds harmless. It costs you twice, once in time and once in errors that nobody notices.</p>

        <LabFrame
          accent={BLUE}
          tryThis={<>First look how much of the three batches is empty. Then sort by length. After that, switch where the memory is read, and watch the dark frames.</>}
          insight={<>Taken as they come, half of the places are empty, because each batch has one long message in it. Sorted by length, hardly any are. And read &ldquo;in the last column&rdquo;, most messages are asked long after their last word.</>}
        >
          <EmptyPlacesLab />
        </LabFrame>

        <h2>The bill in time</h2>
        <p>
          In our {big(D.posts)} forum posts, half have fewer than {D.length[1]} words, and one in ten has more than {D.length[2]}. (I cut them at 500.) In batches of 32, this share of the work goes into empty places:
        </p>
        <Facts
          head={["How the batches are formed", "Empty places"]}
          nums={[1]}
          rows={[
            ["as the posts come", share(E.mixed)],
            ["shuffled, but sorted within heaps of 1,600", share(E["sorted in heaps of 1,600"])],
            ["all sorted by length", share(E["all sorted"], 1)],
          ]}
        />
        <p>
          The middle way is the one to take. Sorting everything would save a little more, but then the network sees all short posts first and all long ones last, and never a mixture. Heaps keep the order random enough. In books, this is called <strong>bucketing</strong>.
        </p>

        <h2>The bill in errors</h2>
        <p>
          Now you save time the clever way, with batches of <em>exactly</em> equal length. No empty places in training at all. The network has a simple job: name the third symbol from the end. It learns to do it perfectly. Then it goes into use, and a short row sits in a batch beside a longer one.
        </p>
        <PredictPrompt
          accent={BLUE}
          prompt={<>It scored 100%. Now five empty places follow each row before the memory is read. Guessing would get 12%. What does it score?</>}
          options={["Still about 100%", "About 70%", "About 14%"]}
          nudge="Locked in. The table has the numbers."
        />
        <Facts
          head={["Trained and read", ...D.more.map((n) => n === 0 ? "none added" : `${n} added`)]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[
            ["never saw an empty place, read in the last column", ...never.map((v) => share(v))],
            ["saw a few of them, read in the last column", ...some.map((v) => share(v))],
            [<strong key="o">read at each row&rsquo;s own end</strong>, ...own.map((v) => share(v))],
          ]}
        />
        <p>
          From perfect to guessing, because of five places with nothing in them. To this network, the empty word was simply a strange new word, and five strange words wiped out its memory. Nothing crashes. No warning. And the answer to your message depends on who else happens to be in the batch.
        </p>
        <p>
          The second row is interesting too. If a network has seen a few empty places in training, it <em>learns</em> to hold still during them, and it holds on for a surprisingly long time. But that&rsquo;s luck you don&rsquo;t need.
        </p>

        <h2>The cure: a mask</h2>
        <p>
          Keep a second table of the same shape, with a 1 where a word stands and a 0 where it doesn&rsquo;t. Use it in three places:
        </p>
        <ol>
          <li><strong>Reading the memory.</strong> Take it at each row&rsquo;s own last word, not in the last column.</li>
          <li><strong>Averages.</strong> If you average over all steps, leave out the empty ones.</li>
          <li><strong>The loss.</strong> If the network answers at every step, an empty place isn&rsquo;t an answer. Otherwise you praise it for predicting &ldquo;nothing&rdquo; after nothing, and the loss looks far better than it is.</li>
        </ol>
        <CodeBlock setup={""} fromScratch={codeMask} />
        <CodeOutput>{outMask}</CodeOutput>
        <p>
          1.23 or 1.8: same network, same answers. The empty places were easy, so they made the average look good. Whenever a loss seems too good to be true, count the empty places.
        </p>
        <Callout color={BLUE} title={<>Transformers need it too</>}>
          There, every word looks at every word, so it would also look at the empty places. The mask sets those scores to minus infinity before the softmax, exactly as with <Link href="/learn/attention-and-transformers/no-peeking" style={link}>words that haven&rsquo;t come yet</Link>. A quick test for any model: add empty places to a short text. The answer must not change.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "A batch has rows of 4, 6, 10 and 100 words. How many places are worked out, and how many hold a word?", options: ["120 and 120", "400 and 120", "100 and 25"], answer: 1, explain: "The rectangle is 4 rows by 100 columns. Only 4 + 6 + 10 + 100 = 120 of its 400 places hold a word, so 70% of the work is for nothing." },
            { q: "Your model gives another answer for the same message when it’s processed alone. What do you suspect first?", options: ["Random numbers", "Empty places that are read or averaged as if they were words", "A broken file"], answer: 1, explain: "Alone, the message has no empty places. In a batch it does. If the answer changes, they’re leaking in somewhere." },
            { q: "Why not simply sort all training texts by length?", options: ["It takes too long", "The batches wouldn’t be random any more, all short texts would come together", "The mask would stop working"], answer: 1, explain: "Descent on batches relies on each one being a fair sample. Sort within shuffled heaps instead. That saves nearly as much." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Feeding the data", href: "/learn/deep-learning-in-practice/feeding-the-data" }, { label: "The recurrent cell", href: `${R}/the-recurrent-cell` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/cutting", label: "Cutting long sequences" }} next={{ href: "/learn/recurrent-networks/why-it-fades", label: "Why the lesson fades" }} />
    </article>
  );
}
