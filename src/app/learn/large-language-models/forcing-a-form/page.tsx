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
import { FormLab } from "@/components/labs/FormLab";

export const metadata = {
  title: "Forcing a form — Manifold",
  description:
    "How to get output that a program can read: asking, asking strictly, or forbidding everything that doesn't fit the form at every single step. Measured on 40 sentences with a small open model, including what a correct form does not guarantee.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.format as unknown as Record<string, Record<string, number> & { example: string }>;
const codeMask = `import numpy as np

rng = np.random.default_rng(2)
signs = list("0123456789:") + ["noon", "about ", "<end>"]

def allowed(so_far):
    "which signs may come next, if the answer must be a time such as 07:45?"
    n = len(so_far)
    if n == 0: return "012"
    if n == 1: return "0123456789" if so_far[0] != "2" else "0123"
    if n == 2: return ":"
    if n == 3: return "012345"
    if n == 4: return "0123456789"
    return ["<end>"]

def write(forced):
    text = ""
    while len(text) < 12:
        scores = rng.normal(size=len(signs)) * 2 + [2 if s in "0159:" else 0 for s in signs]    # stands for the model
        if forced:
            scores = np.where([s in allowed(text) for s in signs], scores, -np.inf)            # the whole trick
        choice = signs[int(np.argmax(scores))]
        if choice == "<end>":
            break
        text += choice
    return text

print("free:  ", [write(False) for _ in range(4)])
print("forced:", [write(True) for _ in range(4)])`;
const outMask = `free:   ['5about 95006', ':5:9:0', '2:754:noon:1', '0:5189597::1']
forced: ['00:16', '01:12', '00:19', '05:35']`;

export default function ForcingAFormPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Forcing a form</>}
        intro={<>I asked a model forty times for JSON, nicely. Not once did I get something that a program could read.</>}
      />

      <div className="lesson">
        <h2>Programs are fussy readers</h2>
        <p>
          A model is to pull data out of emails, and a program is to use them. The model writes: &ldquo;Sure! Here&rsquo;s the JSON you asked for:&rdquo;, and the program crashes at the <em>S</em>. I tried it with 40 sentences such as &ldquo;Our new nurse is called Greta. She is 34 and lives in Leeds.&rdquo; Name, age and city, as JSON please:
        </p>
        <Facts
          head={["", "A program can read it", "The right three keys", "Everything correct"]}
          nums={[1, 2, 3]}
          rows={([["asked", "just asked"], ["asked strictly", "asked strictly: only the object, these keys, no other text"], ["forced", "forced"]] as const).map(([k, n]) => [n, ...["reads as JSON", "right keys", "all correct"].map((q) => share(F[k][q]))])}
        />
        <p>
          The first row looks worse than it is. The JSON was there every time, but wrapped in three backticks, as people do in chats. Asking strictly helped a lot. But there&rsquo;s a method with which it <em>can&rsquo;t</em> go wrong.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>How can you make sure that a model writes valid JSON, without training it again?</>}
          options={["Ask again until it fits", "Say it in capital letters", "At each step, forbid all signs that would break the form"]}
          nudge="Locked in. Click through the five steps in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the five steps with the form enforced. Which signs get crossed out, and who inherits their chances? Then switch the enforcement off and go through it again. What comes out?</>}
          insight={<>At each step, a small program knows what may come next. All other signs get the score minus infinity, so their chance is 0. The rest is shared out again by softmax. The model still chooses, but only among what fits. Without enforcement, it begins with &ldquo;Sure&rdquo;, and it&rsquo;s lost at the first sign.</>}
        >
          <FormLab />
        </LabFrame>

        <h2>In a few lines</h2>
        <p>A model that writes times. Here, dice stand in for the model, so you can see that the form holds even if the model has no idea:</p>
        <CodeBlock setup={""} fromScratch={codeMask} />
        <CodeOutput>{outMask}</CodeOutput>
        <p>
          For JSON, the little program is a bit longer. It keeps in mind which brackets are open and which key is due. You don&rsquo;t have to write it yourself. Most services accept a <strong>schema</strong> and do the rest: it&rsquo;s called <em>structured output</em> or <em>constrained decoding</em>.
        </p>

        <h2>The right form isn&rsquo;t the right content</h2>
        <p>
          Look at the last column of the table again. Forced output could always be read, and still one in ten had something wrong in it. The form says &ldquo;here comes a whole number&rdquo;. It doesn&rsquo;t say which one. Worse: if the age isn&rsquo;t in the text at all, a forced model <em>must</em> write a number. It will make one up.
        </p>
        <Callout color={BLUE} title="Leave a way out">
          <p style={{ marginBottom: 0 }}>
            If something may be missing, the form must allow it: <code>{`"age": 34 or null`}</code>. And if you want the model to <Link href={`${R}/thinking-first`} style={link}>think first</Link>, put a field for the reasoning <em>before</em> the field for the answer. What comes first can&rsquo;t use what comes later.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A model is to answer only &ldquo;yes&rdquo; or &ldquo;no&rdquo;. You force that. For a nonsensical question, what will it say?</>,
            options: ["Nothing", "Yes or no, like every other time", "“I don’t know”"],
            answer: 1,
            explain: <>There&rsquo;s nothing else it may say. Add &ldquo;unclear&rdquo; to the list. Or look at the odds of the two words. If they&rsquo;re nearly equal, that&rsquo;s its way of shrugging.</>,
          }]}
        />

        <Backlinks items={[{ label: "The cover in attention", href: "/learn/attention-and-transformers/no-peeking" }, { label: "Tools and agents", href: `${R}/tools-and-agents` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/why-likely-is-dull", label: "Why the likeliest text is dull" }} next={{ href: "/learn/large-language-models/sampling-by-hand", label: "Sampling by hand" }} />
    </article>
  );
}
