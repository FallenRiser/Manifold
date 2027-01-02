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
import { HandbookLab } from "@/components/labs/HandbookLab";

export const metadata = {
  title: "Looking things up first (RAG) — Manifold",
  description:
    "Retrieval-augmented generation: find the right page, put it in front of the model, and let it answer from there. Measured with an invented handbook: without the page, with it, and with the wrong one, and what one sentence in the prompt changes.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const U = facts.unknown as unknown as Record<string, Record<string, number>>;
const codeRag = `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

handbook = ["The office in Marlwick closes at 17:30. On Fridays it closes at noon.",
            "The lift in Fernford carries at most eight people.",
            "Visitors in Osterby wear a green badge. It must be handed back at the gate.",
            "The key for the archive in Marlwick is kept in room 14."]
question = "When does the office in Marlwick close on Fridays?"

search = TfidfVectorizer(sublinear_tf=True)
pages = search.fit_transform(handbook)                                   # once, for all pages
alike = (search.transform([question]) @ pages.T).toarray()[0]            # for each question
best = np.argsort(-alike)[:2]
for i in best:
    print(f"{alike[i]:.2f}  {handbook[i]}")

prompt = "Answer only from these notes. If the answer isn't there, say so.\\n\\n"
prompt += "\\n".join(f"[{n + 1}] {handbook[i]}" for n, i in enumerate(best))
prompt += f"\\n\\nQuestion: {question}\\nAnswer, with the number of the note:"
print("\\n" + prompt)`;
const outRag = `0.59  The office in Marlwick closes at 17:30. On Fridays it closes at noon.
0.25  The key for the archive in Marlwick is kept in room 14.

Answer only from these notes. If the answer isn't there, say so.

[1] The office in Marlwick closes at 17:30. On Fridays it closes at noon.
[2] The key for the archive in Marlwick is kept in room 14.

Question: When does the office in Marlwick close on Fridays?
Answer, with the number of the note:`;

export default function LookingThingsUpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Core idea"]}
        title={<>Looking things up first (RAG)</>}
        intro={<>I asked a model about sixty offices that don&rsquo;t exist. When does the office in Marlwick close? It knew at once.</>}
      />

      <div className="lesson">
        <h2>What it doesn&rsquo;t know, it doesn&rsquo;t know that it doesn&rsquo;t know</h2>
        <p>
          A language model knows what was in its training text, often roughly, sometimes wrongly. It doesn&rsquo;t know your company&rsquo;s handbook, yesterday&rsquo;s news or your calendar. And if you ask it anyway? I invented a handbook for sixty offices, in places that don&rsquo;t exist, and asked our small model.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The model can&rsquo;t possibly know the answers. How often does it say so by itself?</>}
          options={["Nearly always", "In about half of the cases", "Hardly ever"]}
          nudge="Locked in. The first bar in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Click on the five bars and read the example each time. What does it do without help? What does the sentence &ldquo;you may say you don&rsquo;t know&rdquo; change? And then the most important one: what happens when it gets the <em>wrong</em> page?</>}
          insight={<>Without help, it makes up 88% of the answers and admits to not knowing just once in 60 questions. With the right page in front of it, 98% are right. The bar to worry about is the fourth: with a <em>wrong</em> page, it still makes something up in more than a third of the cases. Only both together, a page and the permission to say &ldquo;it isn&rsquo;t there&rdquo;, make it honest every time.</>}
        >
          <HandbookLab />
        </LabFrame>
        <p>Ten percent of the invented places were &ldquo;right&rdquo;, by the way. That&rsquo;s luck: there are only so many days of the week and so many colours for a door. It&rsquo;s worth remembering when you test: a right answer isn&rsquo;t proof that somebody knew it.</p>

        <h2>First search, then answer</h2>
        <p>So let the model read before it speaks. The recipe is called <strong>RAG</strong>, <em>retrieval-augmented generation</em>, and has four steps:</p>
        <ol>
          <li><strong>Prepare.</strong> <Link href={`${R}/cutting-documents`} style={link}>Cut the documents into pieces</Link> and make each one findable. Once, beforehand.</li>
          <li><strong>Search.</strong> For a question, find the few pieces that fit best.</li>
          <li><strong>Put them in.</strong> Write the pieces into the prompt, before the question.</li>
          <li><strong>Answer.</strong> From these pieces, and with a note about where it says so.</li>
        </ol>
        <CodeBlock setup={""} fromScratch={codeRag} />
        <CodeOutput>{outRag}</CodeOutput>
        <p>
          The search here is <Link href="/learn/text-as-numbers/rare-words" style={link}>TF-IDF</Link>, which you know: rare words that turn up in both count most. It works surprisingly well. The step &ldquo;answer&rdquo; is missing in the cell, because it needs a model. Everything else is ordinary programming.
        </p>

        <h2>Why it&rsquo;s so popular</h2>
        <Facts
          head={["", "Fine-tuning", "Looking up"]}
          rows={[["a fact changes", "train again", "change one line in a document"], ["where does that come from?", "nobody knows", "here’s the note"], ["not everybody may see everything", "impossible, it’s in the weights", "search only what this person may read"], ["costs", "once much", "a little more for each question"]]}
        />

        <h2>If the answer is wrong, whose fault is it?</h2>
        <p>There are two suspects, and you have to question them separately. Otherwise you&rsquo;ll polish the prompt for weeks when the search is to blame.</p>
        <ul>
          <li><strong>The search.</strong> Was the right piece among those found? Count that for a hundred questions, without any model.</li>
          <li><strong>The reader.</strong> Give the model the right piece by hand. Does it then answer correctly? In our test: {share(U["with the right page"].right)}.</li>
        </ul>
        <p>Multiply the two, and you have the best that the whole can reach.</p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The search finds the right piece in 80% of the cases, and with the right piece the model answers correctly in 95%. How good will the whole be, at most?</>,
            options: ["95%", "87.5%", "76%"],
            answer: 2,
            explain: <>0.80 times 0.95 = 0.76. The search is the weaker part, so work on that. (A bit more is possible if the model knows some of the rest by heart, but don&rsquo;t count on it.)</>,
          }]}
        />

        <Backlinks items={[{ label: "Rare words count more", href: "/learn/text-as-numbers/rare-words" }, { label: "Confident and wrong", href: `${R}/confident-and-wrong` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/thinking-first", label: "Thinking before answering" }} next={{ href: "/learn/large-language-models/cutting-documents", label: "Cutting documents, finding the right piece" }} />
    </article>
  );
}
