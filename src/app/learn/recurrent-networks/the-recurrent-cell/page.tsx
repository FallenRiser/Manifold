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
import { Facts } from "@/components/textDraw";
import { OneUnitLab } from "@/components/labs/OneUnitLab";

export const metadata = {
  title: "The recurrent cell — Manifold",
  description:
    "A network that keeps a note and rewrites it with every word: h = tanh(w x + u h). Worked out with a memory of a single number that you can steer yourself, until it never forgets who the sentence is about.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeCell = `def read(sentence_words, w, u):
    h = 0.0                                       # the note is empty at the start
    for word in sentence_words:
        if word in plural.values():
            x = 1.0                               # a plural noun
        elif word in nouns:
            x = -1.0                              # a singular noun
        else:
            x = 0.0                               # any other word
        h = np.tanh(w * x + u * h)                # mix the new word with the old note
        print(f"{word:>7}  x = {x:4}  note = {h:5.2f}")
    return h

text = "the dogs near the cat behind the king".split()
print("memory weight 0.5")
h = read(text, w=1.0, u=0.5)
print("verb:", "run" if h > 0 else "runs")

print("memory weight 2.5")
h = read(text, w=1.0, u=2.5)
print("verb:", "run" if h > 0 else "runs")`;
const outCell = `memory weight 0.5
    the  x =  0.0  note =  0.00
   dogs  x =  1.0  note =  0.76
   near  x =  0.0  note =  0.36
    the  x =  0.0  note =  0.18
    cat  x = -1.0  note = -0.72
 behind  x =  0.0  note = -0.35
    the  x =  0.0  note = -0.17
   king  x = -1.0  note = -0.80
verb: runs
memory weight 2.5
    the  x =  0.0  note =  0.00
   dogs  x =  1.0  note =  0.76
   near  x =  0.0  note =  0.96
    the  x =  0.0  note =  0.98
    cat  x = -1.0  note =  0.90
 behind  x =  0.0  note =  0.98
    the  x =  0.0  note =  0.99
   king  x = -1.0  note =  0.90
verb: run`;

export default function TheRecurrentCellPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>The recurrent cell</>}
        intro={<>Take one number as a memory. Read a word, mix it with the memory, and write the result back. That&rsquo;s the whole idea, and one single number is enough to solve our sentences.</>}
      />

      <div className="lesson">
        <h2>Keep a note</h2>
        <p>
          Read &ldquo;the dogs near the cat behind the king&rdquo; aloud. When you get to the end, you don&rsquo;t go back to the start. You still know it&rsquo;s about <em>dogs</em>, because you kept that in mind and let the rest go by.
        </p>
        <p>
          A <strong>recurrent network</strong> does the same. It has a <strong>state</strong>, a short row of numbers, which is its note. For each word it does one thing: it makes a <em>new</em> note from the word and the <em>old</em> note.
        </p>
        <MathBlock>{String.raw`h_t = \tanh(\,w\,x_t + u\,h_{t-1} + b\,)`}</MathBlock>
        <p>Read it from the inside out, with the names:</p>
        <Facts
          head={["Sign", "What it is"]}
          rows={[
            [<M key="a">x_t</M>, "the word at place t, as a number (later: as a row of numbers)"],
            [<M key="b">{"h_{t-1}"}</M>, "the note after the word before. At the very start it’s 0"],
            [<M key="c">w</M>, "how strongly the new word speaks"],
            [<M key="d">u</M>, "how strongly the old note speaks. This one is new: a weight on the network’s own past"],
            [<M key="e">b</M>, "a shift, as in every neuron. We leave it out in the example"],
            [<M key="f">\tanh</M>, <>squashes the sum to between &minus;1 and 1, so that the note can&rsquo;t grow without end. You know it from <Link key="g" href="/learn/activation-functions" style={link}>activation functions</Link></>],
          ]}
        />
        <p>
          Apart from the part with u, that&rsquo;s an ordinary neuron. The <M>{String.raw`u\,h_{t-1}`}</M> is what makes it recurrent: the output of the last step comes back as an input.
        </p>

        <h2>One number, by hand</h2>
        <p>
          Let the words come in as simply as possible: a plural noun is +1, a singular noun is &minus;1, and every other word is 0. The note is one number. At the end, we read its sign: above 0 means <em>run</em>, below 0 means <em>runs</em>.
        </p>
        <p>
          Now you have two voices in the bracket. The new word speaks with strength w, the old note with strength u. Who should win?
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The first noun should decide, and all later nouns should be ignored. Which weights do that?</>}
          options={["w large and u small: listen carefully to each word", "u clearly larger than w: the note is louder than any new word", "It can’t be done with a single number"]}
          nudge="Locked in. Now find the weights in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Leave w at 1.5 and turn up u. At which value does the note stop changing its sign in the middle of the sentence? Then look at the share over all sentences. Can you bring it to 100%? And what happens with u = 0?</>}
          insight={<>With u = 0.5, each new noun overwrites the note and the last one usually wins: 57% over all sentences. The first noun wins as soon as its note is louder than any new word. For w = 1.5, that&rsquo;s so from u = 2.1 on, and then it&rsquo;s 100%, for any number of nouns in between. One number and two weights solve what a table of millions of counts couldn&rsquo;t.</>}
        >
          <OneUnitLab />
        </LabFrame>

        <h2>Why it holds</h2>
        <p>
          The first noun sets the note. With w = 1 that&rsquo;s <M>{String.raw`\tanh(1) = 0.76`}</M>. With a memory weight of 2.5, the old note now speaks with <M>{String.raw`2.5\cdot 0.76 = 1.9`}</M>. A noun of the other kind can only say &minus;1. So the sum stays positive, <M>{String.raw`1.9 - 1 = 0.9`}</M>, and the note stays positive too. And when a word with x = 0 comes by, the note pushes itself up again, to about 0.98.
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeCell} />
        <CodeOutput>{outCell}</CodeOutput>
        <p>
          The same words, the same network, and one weight that&rsquo;s different. With 0.5 the note fades and the last noun takes over. With 2.5 it&rsquo;s written once and stays.
        </p>

        <h2>From one number to many</h2>
        <p>
          A real network has more to remember than one thing. So the note becomes a row of, say, 64 numbers, the word becomes a <Link href="/learn/text-as-numbers/the-embedding-layer" style={link}>word vector</Link>, and the two weights become two tables:
        </p>
        <MathBlock>{String.raw`h_t = \tanh(\,W x_t + U h_{t-1} + b\,)`}</MathBlock>
        <p>
          W has one weight from every number of the word to every number of the note. U has one from every number of the old note to every number of the new one. Everything else stays as it was. Each of the 64 numbers can hold on to something different: one to the subject, another to whether a question was opened.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The note is 0.98 and the memory weight is 2.5. How strong would w have to be, so that a noun of the other kind turns the note round?</>,
            options: ["More than 0.98", "More than 2.45", "It can never be turned round"],
            answer: 1,
            explain: <>The note speaks with 2.5 times 0.98, which is 2.45. The new word has to be louder than that. A network can learn both: words that may overwrite the note, and words that may not.</>,
          }]}
        />

        <Callout color={BLUE} title="A name you'll meet">
          <p style={{ marginBottom: 0 }}>
            The state is often called the <strong>hidden state</strong>, because it&rsquo;s neither an input nor an answer. Nobody tells the network what to write there. It finds out during training what&rsquo;s worth noting.
          </p>
        </Callout>

        <Backlinks items={[{ label: "What a neuron computes", href: "/learn/perceptron-to-mlp" }, { label: "tanh and zero-centring", href: "/learn/activation-functions/tanh-and-zero-centring" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/where-counting-runs-out", label: "Where counting runs out" }} next={{ href: "/learn/recurrent-networks/the-same-weights", label: "The same weights at every step" }} />
    </article>
  );
}
