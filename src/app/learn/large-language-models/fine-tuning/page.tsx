import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { OldAndNewLab } from "@/components/labs/OldAndNewLab";

export const metadata = {
  title: "Fine-tuning — Manifold",
  description:
    "Training a finished model further on your own text: what it gains against a new model from nothing, what it forgets, measured in both directions, how small the steps should be, and when you shouldn't do it at all.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.borrow as unknown as { base: { new: number; old: number }; weights: number } & Record<string, { new: number; old: number; learn: number; lr: number }>;
const torchTune = `from transformers import AutoModelForCausalLM, AutoTokenizer, Trainer, TrainingArguments

name = "some-open-model"                                  # read its licence and its model card first
tokenizer, model = AutoTokenizer.from_pretrained(name), AutoModelForCausalLM.from_pretrained(name)

def prepare(example):
    talk = tokenizer.apply_chat_template(example["messages"], tokenize=False)      # the marks of THIS model
    return tokenizer(talk, truncation=True, max_length=1024)

settings = TrainingArguments(
    output_dir="tuned",
    learning_rate=1e-5,                                   # a hundredth of what you'd take from nothing
    num_train_epochs=2,                                   # few rounds, or it learns your examples by heart
    per_device_train_batch_size=4, gradient_accumulation_steps=8,
    eval_strategy="epoch", save_strategy="epoch", load_best_model_at_end=True,
)
Trainer(model, settings, train_dataset=train.map(prepare), eval_dataset=held_back.map(prepare)).train()`;

export default function FineTuningPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Fine-tuning</>}
        intro={<>I taught a small forum model the language of this website. It learned quickly. And it paid with something that nobody had asked it for.</>}
      />

      <div className="lesson">
        <h2>Don&rsquo;t start from nothing</h2>
        <p>
          You want a model that writes like your company, knows your technical terms, or answers in a certain form. Training one from nothing would take more text than you&rsquo;ll ever have. So take a finished one and train it <em>further</em>, on your text, with small steps. That&rsquo;s <strong>fine-tuning</strong>, the same idea as with <Link href="/learn/convolutional-networks/borrowing" style={link}>networks for pictures</Link>.
        </p>
        <p>
          I tried it in miniature. A small model with {big(F.weights)} weights had learned from forum messages, letter by letter. Then it got the text of this website. How many bits does each letter cost, on pages it hasn&rsquo;t seen, and on forum messages it hasn&rsquo;t seen?
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You have about 20 pages of new text. Which model is better on <em>other</em> pages of the same site afterwards: a new one that learned only from these 20 pages, or the forum model that was trained further on them?</>}
          options={["The new one, it isn’t distracted by the forum", "The forum model, by far", "They’re about equal"]}
          nudge="Locked in. In the lab, further to the left is better on the new text."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare &ldquo;from nothing&rdquo; with &ldquo;all weights&rdquo;, first with little text, then with much. After that, look upwards: what has happened to the forum? Is there a way of learning the new text without losing the old?</>}
          insight={<>With little text, starting from nothing is far behind: {F["from nothing | little"].new.toFixed(2)} bits for each letter on new pages of the site, against {F["everything | little"].new.toFixed(2)} for the forum model trained further. Even with all of the site&rsquo;s text, it stays at {F["from nothing | much"].new.toFixed(2)}, while the forum model gets down to {F["everything | much"].new.toFixed(2)}. Now look up. Training all weights costs the forum dearly: from {F.base.old.toFixed(2)} bits to {F["everything | much"].old.toFixed(2)}.</>}
        >
          <OldAndNewLab ways={["from nothing", "last layer", "everything"]} />
        </LabFrame>
        <p>
          So borrowing wins by far, even with a few pages. The new model wastes its little text on learning spelling, while the forum model already knows it and only has to learn the words of this site. But the more it adapts, the more of the forum it forgets.
        </p>

        <h2>Forgetting</h2>
        <p>
          Nothing in the loss says &ldquo;keep what you know&rdquo;. If a weight helped with forum messages and gets in the way now, it&rsquo;s changed. The larger the steps and the longer the training, the more gets lost. This is called <strong>catastrophic forgetting</strong>, and the name is a little dramatic. With small steps, it&rsquo;s bearable.
        </p>
        <Facts
          head={["To forget less", "How"]}
          rows={[
            ["small steps, few rounds", "a hundredth of the usual step size, one to three rounds"],
            ["mix in old text", "one part of ten from the general text is often enough"],
            ["change only a few weights", <Link key="a" href={`${R}/few-weights`} style={link}>the next page</Link>],
            ["measure it", "keep a test for what the model could do before, and run it again"],
          ]}
        />

        <h2>In practice</h2>
        <CodeBlock fromScratch={torchTune} />

        <h2>What it&rsquo;s good for, and what it isn&rsquo;t</h2>
        <p>
          Fine-tuning teaches <strong>manner</strong> well: tone, form, technical language, how to sort something. It teaches <strong>facts</strong> badly. You&rsquo;d have to show each fact in many wordings, and next month half of them are out of date. For facts, let the model <Link href={`${R}/looking-things-up`} style={link}>look them up</Link>.
        </p>

        <DecisionPoint
          accent={BLUE}
          question={<>A shop wants a chatbot that knows the opening hours, the stock and the return policy, and that sounds friendly. There are 200 old conversations. What do you do?</>}
          options={[
            { label: "Fine-tune on the 200 conversations", verdict: "miss", response: "The old conversations have old prices and old stock in them. It would learn exactly those by heart." },
            { label: "A system prompt for the tone, look up hours and stock in the database, and keep the 200 conversations as a test", verdict: "best", response: "The facts come from where they’re up to date. The tone is a matter of a few sentences. And you have a real test that shows whether it works." },
            { label: "Train a small model of your own", verdict: "close", response: "It would be cheap to run, but 200 conversations are far too few. Perhaps in a year, with 20,000 of them." },
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>After fine-tuning, your model is better at your task. How do you find out whether it has become worse at something else?</>,
            options: ["You can’t", "Run the same general test before and after", "Look at the training loss"],
            answer: 1,
            explain: <>The training loss knows only your task. What was lost shows up only in a test about something else, and only if you ran it <em>before</em> as well.</>,
          }]}
        />

        <Backlinks items={[{ label: "Borrowing a trained network", href: "/learn/convolutional-networks/borrowing" }, { label: "Prompt, look up or fine-tune?", href: `${R}/which-way` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/following-instructions", label: "Following instructions" }} next={{ href: "/learn/large-language-models/few-weights", label: "Changing few weights (LoRA)" }} />
    </article>
  );
}
