import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ToolLoopLab } from "@/components/labs/ToolLoopLab";

export const metadata = {
  title: "Tools and agents — Manifold",
  description:
    "How a text model acts: it writes a request, a program carries it out, and the result becomes part of the text. The loop in twenty lines, why ten steps of 95% make only 60%, what a second look is worth, and which actions need a human.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeAgent = `import json

def calculator(expression):
    allowed = set("0123456789+-*/(). ")
    return str(eval(expression)) if set(expression) <= allowed else "error: only numbers and + - * / ( ) are allowed"

stock = {"apples": 40, "pears": 12}
tools = {"calculator": calculator, "stock": lambda item: str(stock.get(item, f"error: no such item. There are: {', '.join(stock)}"))}

def model(messages):                                   # stands for a language model: decides from the text so far
    results = [m["content"] for m in messages if m["role"] == "tool"]
    if len(results) == 0: return {"tool": "stock", "input": "apple"}                    # a slip: it's "apples"
    if len(results) == 1: return {"tool": "stock", "input": "apples"}                   # it has read the error
    if len(results) == 2: return {"tool": "calculator", "input": f"{results[1]} * 0.35"}
    return {"answer": f"All the apples together are worth {float(results[2]):.2f} euros."}

messages = [{"role": "user", "content": "An apple costs 35 cents. What are all our apples worth?"}]
for turn in range(8):                                  # never without a limit
    step = model(messages)
    if "answer" in step:
        print("ANSWER ", step["answer"]); break
    result = tools[step["tool"]](step["input"])        # the program does it, not the model
    print(f"CALL    {step['tool']}({step['input']!r})  ->  {result}")
    messages += [{"role": "assistant", "content": json.dumps(step)}, {"role": "tool", "content": result}]`;
const outAgent = `CALL    stock('apple')  ->  error: no such item. There are: apples, pears
CALL    stock('apples')  ->  40
CALL    calculator('40 * 0.35')  ->  14.0
ANSWER  All the apples together are worth 14.00 euros.`;

export default function ToolsAndAgentsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Tools and agents</>}
        intro={<>A model can&rsquo;t send an email, look at a clock or press a button. It can only write. So how does it book your train?</>}
      />

      <div className="lesson">
        <h2>It writes, somebody else acts</h2>
        <p>
          A language model does one thing: it turns text into text. But what if the text it writes is an <em>order form</em>, and a program is waiting for order forms? The model writes <code>weather(&quot;Bern&quot;)</code>. The program sees that, asks the weather service, and puts the answer into the conversation. Then the model writes on, and now it knows the weather.
        </p>
        <p>
          Such an order form is called a <strong>tool call</strong>. Beforehand, the model gets a list of the tools: their names, what they&rsquo;re for, and what they need. It has been trained on many such conversations and has learned when to reach for which tool. And the <Link href={`${R}/forcing-a-form`} style={link}>form</Link> of the call can be enforced.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>An agent needs 10 steps that build on each other, and gets each one right with 95%. How often does the whole job succeed?</>}
          options={["In 95% of the cases", "In about 60%", "In about 10%"]}
          nudge="Locked in. The lower half of the lab works it out."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the conversation step by step. Who does what? Then set the lower half to 95% and 10 steps. How many steps can you afford if the job is to succeed in at least half of the cases? And what does a second try for each step bring?</>}
          insight={<>Ten steps at 95% make 60%, and at 14 steps you&rsquo;re below one half. But if each step may be tried again when it went wrong, ten steps reach 98%. So the most important thing about an agent isn&rsquo;t that it makes no mistakes. It must <em>notice</em> them.</>}
        >
          <ToolLoopLab />
        </LabFrame>

        <h2>The loop</h2>
        <p>
          If you let the model call tools <strong>in a loop</strong>, until it says that it&rsquo;s done, that&rsquo;s an <strong>agent</strong>. It sounds mysterious, and it&rsquo;s twenty lines. Here, a small function plays the model, so that you can see all of it:
        </p>
        <CodeBlock setup={""} fromScratch={codeAgent} />
        <CodeOutput>{outAgent}</CodeOutput>
        <p>
          Look at the first call. It was wrong. But the error message said what would have been right, so the second attempt succeeded. <strong>Good error messages are the best thing you can do for an agent.</strong> &ldquo;Error 500&rdquo; helps nobody.
        </p>

        <MathBlock>{String.raw`P(\text{all right}) = p^{\,n}\qquad 0.95^{10} = 0.60\qquad \big(1 - 0.05^2\big)^{10} = 0.975`}</MathBlock>

        <h2>What makes an agent dependable</h2>
        <Facts
          head={["Do", "Why"]}
          rows={[
            ["few tools, with clear descriptions", "with forty similar ones, it picks the wrong one"],
            ["a check that doesn’t depend on the model", "do the tests pass? Does the sum add up? Is the file there?"],
            ["a limit for steps and money", "otherwise it goes round in circles all night"],
            ["a log of every call", "so you can see where it went off course"],
            ["as few steps as possible", "if you know the order beforehand, write an ordinary program that calls the model only where it’s needed"],
          ]}
        />

        <h2>Who presses the button?</h2>
        <p>
          Reading is harmless, sending isn&rsquo;t. Sort the tools by what can&rsquo;t be undone. The weather may be asked freely. A draft may be written freely. But before something is sent, paid, deleted or published, a person should see it. And whatever the agent <em>reads</em> can contain <Link href={`${R}/hidden-orders`} style={link}>orders from strangers</Link>. An agent that reads your mail and may also send mail is an open door.
        </p>

        <DecisionPoint
          accent={BLUE}
          question={<>An agent is to sort invoices that come in by email: read the amount, compare it with the order, pay. What may it do alone?</>}
          options={[
            { label: "Everything, that’s what it’s for", verdict: "miss", response: "One forged invoice that says “pay at once to this new account”, and the money is gone." },
            { label: "Read and compare. If everything matches, it prepares the payment, and a person releases it", verdict: "best", response: "The tedious part is gone, and the step that can’t be undone has two pairs of eyes. You can loosen the rule for small amounts later, once you have numbers." },
            { label: "Only read the amounts out", verdict: "close", response: "Safe, but then somebody still has to do the comparing, which is what takes the time and what a machine does well." },
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your agent has to add up 200 numbers. What&rsquo;s the best way?</>,
            options: ["Let it think carefully, step by step", "Give it a calculator, or let it write a small program", "Take a larger model"],
            answer: 1,
            explain: <>200 steps in the head go wrong even at 99.9% (that leaves 82%). A program adds without mistakes. Let the model do what only it can do, and leave the rest to tools.</>,
          }]}
        />

        <Backlinks items={[{ label: "Forcing a form", href: `${R}/forcing-a-form` }, { label: "Thinking before answering", href: `${R}/thinking-first` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/cutting-documents", label: "Cutting documents, finding the right piece" }} next={{ href: "/learn/large-language-models/long-inputs", label: "Long inputs" }} />
    </article>
  );
}
