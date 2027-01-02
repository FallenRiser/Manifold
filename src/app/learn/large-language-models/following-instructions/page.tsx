import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ChatFormLab } from "@/components/labs/ChatFormLab";

export const metadata = {
  title: "Following instructions — Manifold",
  description:
    "How a text guesser becomes an assistant: a conversation written as one long text with marks, thousands of good answers to imitate, and a loss that counts only the answer. The same model with and without the marks, side by side.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.plain as unknown as { question: string; "carried on": string; answered: string }[];
const codeTalk = `import numpy as np

talk = [("user", "How many legs does a spider have?"), ("assistant", "A spider has eight legs.")]

pieces, counts = [], []
for who, words in talk:
    part = [f"<|{who}|>"] + words.split() + ["<|end|>"]
    pieces += part
    counts += [0] + [int(who == "assistant")] * (len(part) - 1)        # the mark itself is given, not guessed

for piece, c in zip(pieces, counts):
    print(f"{'learn' if c else '  -  '}  {piece}")

surprise = np.array([5.0, 4.1, 3.9, 4.4, 2.2, 3.0, 2.8, 3.1, 0.4, 0.9, 1.1, 0.8, 0.2, 0.7, 0.5, 0.3])
mask = np.array(counts)
print(f"\\nmean over everything {surprise.mean():.2f},  over the answer only {(surprise * mask).sum() / mask.sum():.2f}")`;
const outTalk = `  -    <|user|>
  -    How
  -    many
  -    legs
  -    does
  -    a
  -    spider
  -    have?
  -    <|end|>
  -    <|assistant|>
learn  A
learn  spider
learn  has
learn  eight
learn  legs.
learn  <|end|>

mean over everything 2.09,  over the answer only 0.60`;

export default function FollowingInstructionsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Core idea"]}
        title={<>Following instructions</>}
        intro={<>You ask: &ldquo;What is the capital of Portugal?&rdquo; The model answers: &ldquo;What is the capital of Spain?&rdquo; For a guesser, that&rsquo;s a perfectly good reply.</>}
      />

      <div className="lesson">
        <h2>It only carries on</h2>
        <p>
          After the great reading, the model can carry on with any text. But a question on the internet is often followed not by an answer but by more questions: in a quiz, on a worksheet, in a forum. So the model writes more questions. It isn&rsquo;t being stubborn. It&rsquo;s doing exactly what it learned.
        </p>
        <p>
          Here&rsquo;s the same small open model twice. On the left, it gets the bare text and carries on. On the right, it gets it in the form of a conversation:
        </p>
        <Facts
          head={["The text", "Just carried on", "As a conversation"]}
          rows={Q.map((q) => [<b key="q">{q.question}</b>, <span key="a" style={{ whiteSpace: "pre-wrap" }}>{q["carried on"].trim().slice(0, 190)} …</span>, <span key="b" style={{ whiteSpace: "pre-wrap" }}>{q.answered.trim().slice(0, 190)}{q.answered.length > 190 ? " …" : ""}</span>])}
        />
        <p>
          That isn&rsquo;t what I promised above. This model doesn&rsquo;t write more questions. Even when it just carries on, it answers, and on the poem it even starts with its habit of thinking aloud. The reason: it isn&rsquo;t a raw model. Its makers have already trained it on conversations, and that shows even in plain text. A model straight after the great reading, a so-called <em>base model</em>, behaves as described. And look at what it says. As a conversation, it names Porto as the capital of Portugal, which is wrong. Carried on, it says Lisbon, which is right. Small models aren&rsquo;t reliable even on simple facts.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A conversation has speech bubbles for two people. The model knows only one long text. How does it know who&rsquo;s speaking?</>}
          options={["It gets two separate inputs", "Special marks in the text say whose turn it is", "It guesses from the style"]}
          nudge="Locked in. Switch the view in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the conversation as you know it. Then switch to what the model gets. At last, look at what it learns from. Why isn&rsquo;t the question among it?</>}
          insight={<>Special signs separate the turns. They never turn up in ordinary text, so nobody can fake them by typing. The loss counts only what the assistant says, including the end mark. If the questions counted as well, the model would learn to invent users.</>}
        >
          <ChatFormLab />
        </LabFrame>

        <h2>Show it how</h2>
        <p>
          Now take some thousands of conversations with <strong>good answers</strong>, written or checked by people, and train on. It&rsquo;s the same loss as before, just with another text and with the mask. This is called <strong>instruction tuning</strong> or <em>supervised fine-tuning</em>.
        </p>
        <CodeBlock setup={""} fromScratch={codeTalk} />
        <CodeOutput>{outTalk}</CodeOutput>
        <p>
          Compared with the reading, this is tiny. A few thousand very good examples do more than a million mediocre ones, because the model doesn&rsquo;t have to learn anything new about the world. It only learns <em>which kind of text</em> it should carry on now: a helpful one.
        </p>

        <h2>The system prompt</h2>
        <p>
          Before the first question, there&rsquo;s usually a text that the user doesn&rsquo;t see: who the assistant is, what it may do, how it should sound. In training, the model has seen many such texts and learned to stick to them. That&rsquo;s all there is to it. It&rsquo;s not a lock and not a law, just text that it has learned to take seriously. What follows from that is on the page about <Link href={`${R}/hidden-orders`} style={link}>hidden orders</Link>.
        </p>

        <h2>What can go wrong</h2>
        <Facts
          head={["Fault", "What happens"]}
          rows={[
            ["the wrong marks", "each family of models has its own. With the wrong ones, it works, only worse, and nobody tells you"],
            ["the end mark didn’t count for the loss", "it answers, and then goes on to invent the next question"],
            ["answers that know more than the model", "it learns that one may say things one doesn’t know. That teaches it to make things up"],
            ["all examples are polite and long", "so is every answer from now on, even to “yes or no?”"],
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You train a model with examples in which every answer begins with &ldquo;Great question!&rdquo;. What have you taught it?</>,
            options: ["To appreciate questions", "That an answer begins with these two words, always", "Nothing, the content counts"],
            answer: 1,
            explain: <>It imitates what it&rsquo;s shown, the quirks as well as the qualities. That&rsquo;s why the choice of examples is the most important decision of this step.</>,
          }]}
        />

        <Backlinks items={[{ label: "One job: the next word", href: R }, { label: "Fine-tuning", href: `${R}/fine-tuning` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/sampling-by-hand", label: "Sampling by hand" }} next={{ href: "/learn/large-language-models/fine-tuning", label: "Fine-tuning" }} />
    </article>
  );
}
