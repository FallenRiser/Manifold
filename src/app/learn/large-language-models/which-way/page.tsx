import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Prompt, look up or fine-tune? — Manifold",
  description:
    "The language model playbook: which method cures which weakness, in which order to try them, a plan for the first week, what it costs, the usual symptoms with their causes, and one minute for the interview.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function WhichWayPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Prompt, look up or fine-tune?</>}
        intro={<>Three tools for three different ailments. Most projects reach for the most expensive one first.</>}
      />

      <div className="lesson">
        <h2>What&rsquo;s wrong with the answer?</h2>
        <p>Before you choose a method, look at fifty bad answers and sort them. Nearly all fall into one of four boxes, and each box has its own remedy:</p>
        <Facts
          head={["The answer is", "It lacks", "Remedy"]}
          rows={[
            ["about the wrong thing, or in the wrong form", "a clear task", <>a better prompt, <Link key="a" href={`${R}/examples-in-the-prompt`} style={link}>examples</Link>, an <Link key="b" href={`${R}/forcing-a-form`} style={link}>enforced form</Link></>],
            ["made up, or out of date", "facts", <Link key="c" href={`${R}/looking-things-up`} style={link}>look things up</Link>],
            ["badly calculated, or jumps to a conclusion", "steps", <><Link key="d" href={`${R}/thinking-first`} style={link}>think first</Link>, or a <Link key="e" href={`${R}/tools-and-agents`} style={link}>tool</Link></>],
            ["right, but in the wrong tone, too long, too slow, too dear", "habit", <><Link key="f" href={`${R}/fine-tuning`} style={link}>fine-tune</Link>, often a <Link key="g" href={`${R}/a-small-student`} style={link}>smaller model</Link></>],
          ]}
        />

        <PredictPrompt
          accent={BLUE}
          prompt={<>A model is to answer questions about 5,000 products whose prices change every day. The team wants to fine-tune it on the product list. What will happen?</>}
          options={["It works well, 5,000 isn’t much", "Tomorrow, the prices are wrong, and it mixes up similar products", "It forgets how to speak"]}
          nudge="Locked in. Which of the four boxes is that?"
        />
        <p>It&rsquo;s the second box: facts. They belong in a database that the model may ask. Fine-tuning would press them into the weights, blurred, and with yesterday&rsquo;s date.</p>

        <h2>In this order</h2>
        <ol>
          <li><strong>A test first.</strong> Fifty real questions with good answers, before you change anything. Without them, you&rsquo;re only guessing whether it has got better.</li>
          <li><strong>The prompt.</strong> Say what you want, for whom, in which form, and what to do when something&rsquo;s missing. That takes an hour and often solves the problem.</li>
          <li><strong>Examples.</strong> Three to ten, including difficult ones.</li>
          <li><strong>Look things up,</strong> if facts are missing. First measure the search, then the answer.</li>
          <li><strong>A larger model,</strong> as a trial. If it can&rsquo;t do it either, it&rsquo;s not the model.</li>
          <li><strong>Fine-tune,</strong> if the task is fixed, if you have hundreds of good examples, and if it runs often enough to pay off.</li>
        </ol>
        <p>They don&rsquo;t exclude each other. Many good systems use a small fine-tuned model that looks things up and gets a clear prompt.</p>

        <h2>What does it cost?</h2>
        <Facts
          head={["", "Prompt", "Look up", "Fine-tune"]}
          rows={[["until the first result", "an hour", "days", "weeks"], ["for each question", "more, with every line of the prompt", "more, for the pieces that are read", "less, a short prompt and a small model are enough"], ["when something changes", "change a sentence", "change a document", "train again"], ["skills needed", "clear language", "ordinary programming, search", "data work, graphics cards, patience"]]}
        />

        <h2>Symptoms and suspects</h2>
        <Facts
          head={["You see", "Look here first"]}
          rows={[
            ["good in the demo, bad with real users", "your test questions sound like you, not like them. Collect real ones"],
            ["it ignores a rule in a long prompt", "too many rules, or two that contradict each other. Put the important one at the end"],
            ["it was better yesterday", "the provider has changed the model. Fix the version, and run your test each day"],
            ["answers get cut off", "the limit for the length"],
            ["it says “I don’t know” too often", "the search finds nothing, or you’ve scared it too much"],
            ["the bill explodes", "the whole history is sent again with each question"],
          ]}
        />

        <DecisionPoint
          accent={BLUE}
          question={<>An insurance company gets 20,000 letters a month. Each has to be sorted into one of 12 departments. There are three years of letters that people have sorted. What do you build?</>}
          options={[
            { label: "An agent with a large model that reads each letter and thinks about it", verdict: "miss", response: "It would work, slowly and at a high price, and you’d throw away 700,000 labelled examples." },
            { label: "Bag of words with logistic regression as a start, then a small fine-tuned model, and unclear letters go to a person", verdict: "best", response: "The simple one is ready on the first day and sets the bar. With 700,000 examples, a small model gets very good, runs on your own machine, and gives odds. Below 80%, a person decides." },
            { label: "Ten examples for each department in the prompt of a large model", verdict: "close", response: "A good trial if you had no labels. You do have them, though, and 120 examples would be read again with each of 20,000 letters." },
          ]}
        />

        <Callout color={BLUE} title="In an interview: one minute">
          <p style={{ marginBottom: 0 }}>
            &ldquo;A language model is a transformer trained to predict the next token, then tuned on demonstrations and preferences. At inference I control it with the prompt, temperature and top-p, and I constrain the output if a program reads it. If facts are missing, I use retrieval: hybrid search over chunks, and I evaluate retrieval recall and answer quality separately. If behaviour is wrong, I start with instructions and examples, and only then fine-tune, usually with LoRA. For cost I look at quantisation, a distilled smaller model, batching and prompt caching. I evaluate on my own held-out set, because public benchmarks may be contaminated, and I check any LLM judge against human labels. And since the model can&rsquo;t separate instructions from data, I limit what its tools may do.&rdquo;
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The answers are factually right, but every one of them has the wrong form, although the form is described in the prompt. What next?</>,
            options: ["Look things up", "Show two or three complete examples, and enforce the form", "Fine-tune"],
            answer: 1,
            explain: <>It&rsquo;s the first box. Examples show a form better than any description, and an enforced form can&rsquo;t go wrong. Fine-tuning would work as well, but you&rsquo;d be using a crane to hang up a picture.</>,
          }]}
        />

        <Backlinks items={[{ label: "The deep learning checklist", href: "/learn/deep-learning-in-practice/the-checklist" }, { label: "Which one, when? (transformers)", href: "/learn/attention-and-transformers/which-one" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/hidden-orders", label: "Bias, privacy and hidden orders" }} next={{ href: "/learn/large-language-models/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
