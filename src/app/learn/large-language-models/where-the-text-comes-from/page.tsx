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
import { RawTextLab } from "@/components/labs/RawTextLab";

export const metadata = {
  title: "Where the text comes from — Manifold",
  description:
    "From the raw internet to training text: what real messages consist of, measured on 35 million letters, how duplicates and rubbish are filtered out, why no filter is neutral, and what questions about privacy and rights remain.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const W = facts.raw as unknown as Record<string, number>;
const codeTwice = `import re

pages = ["Buy cheap watches now! Buy cheap watches now! Click here click here",
         "The heron stands still for a long time. Then it strikes, faster than you can see.",
         "Home | About | Login | Cookies | Home | About | Login",
         "The heron stands still for a long time.  Then it strikes, faster than you can see!",
         "Add the flour slowly and keep stirring, so that no lumps form in the dough."]

def words(t):
    return re.findall(r"[a-z]+", t.lower())

seen, kept = set(), []
for page in pages:
    w = words(page)
    key = " ".join(w)                                         # the same words count as the same page
    different = len(set(w)) / len(w)                          # rubbish repeats itself
    sentences = len(re.findall(r"[a-z][.!?]", page))
    reason = "came before" if key in seen else "repeats itself" if different < 0.7 else "no sentences" if sentences == 0 else ""
    seen.add(key)
    if not reason:
        kept.append(page)
    print(f"{reason or 'kept':15} {page[:46]}")
print(len(kept), "of", len(pages), "pages are left")`;
const outTwice = `repeats itself  Buy cheap watches now! Buy cheap watches now! 
kept            The heron stands still for a long time. Then i
repeats itself  Home | About | Login | Cookies | Home | About 
came before     The heron stands still for a long time.  Then 
kept            Add the flour slowly and keep stirring, so tha
2 of 5 pages are left`;

export default function WhereTheTextComesFromPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Where the text comes from</>}
        intro={<>I took 18,846 real messages from the internet and counted. Only 59% of the letters were what the writers had written themselves.</>}
      />

      <div className="lesson">
        <h2>The internet, unwashed</h2>
        <p>
          The largest part of the training text comes from the web. Programs go from link to link and store what they find: billions of pages. To that come books, encyclopedias, program code, research papers and talks that were written down. It sounds like the knowledge of mankind. What it looks like at first is something else.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Take ordinary forum messages, exactly as they&rsquo;re stored. How much of the text did the person who sent the message write themselves?</>}
          options={["About 95%", "About 80%", "About 60%"]}
          nudge="Locked in. The bar in the lab shows what the rest is."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the five parts and decide which of them a language model should learn from. Throw the others out one by one. How much text is left at the end?</>}
          insight={<>{share(W["quoted from others"])} is copied from earlier messages, {share(W.headers)} are technical lines, {share(W.signatures)} greetings and mottos. A model that reads all this learns to write mottos. If you throw it out, {share(W["own words"])} is left. For web pages, it&rsquo;s often only a small fraction, because menus, advertising and copies make up so much.</>}
        >
          <RawTextLab />
        </LabFrame>

        <h2>Four sieves</h2>
        <Facts
          head={["Sieve", "Throws out", "Danger"]}
          rows={[
            ["Is it text at all?", "menus, tables of links, encoded files", "poems and program code look strange, too"],
            ["Which language?", "everything that isn’t wanted", "rare languages are recognised worst and vanish"],
            ["Is it any good?", "advertising, nonsense, copies of machines", "“good” often means: like an encyclopedia. The language of many people sounds different"],
            ["Has it been here before?", "the same page on a hundred sites", "nearly the same is harder to find than the same"],
          ]}
        />
        <CodeBlock setup={""} fromScratch={codeTwice} />
        <CodeOutput>{outTwice}</CodeOutput>
        <p>
          Three simple rules, and only two pages are left. Real sieves are finer, but they work in the same way. A small classifier learns from examples what a &ldquo;good&rdquo; page looks like, and then it judges billions of them.
        </p>

        <h2>Why copies do so much harm</h2>
        <p>
          In our messages, {share(W["lines that came before"])} of the text stands in lines that already came earlier, word for word. That&rsquo;s bad for three reasons. The model spends its time on things it has already learned. It learns by heart what it sees often, and that can include <Link href={`${R}/hidden-orders`} style={link}>somebody&rsquo;s phone number</Link>. And if a text from the test also stands in the training, <Link href={`${R}/already-seen`} style={link}>the test is worth nothing</Link>.
        </p>

        <h2>Questions that no sieve answers</h2>
        <ul>
          <li><strong>Whose text is it?</strong> Most writers were never asked. Courts in many countries are working on what&rsquo;s allowed.</li>
          <li><strong>Who&rsquo;s in it?</strong> {share(W["with an address"])} of our messages contain at least one email address. People wrote them for a forum, not for a machine.</li>
          <li><strong>Who&rsquo;s missing?</strong> Whoever isn&rsquo;t on the web, or writes in a small language, hardly turns up.</li>
          <li><strong>Until when?</strong> The text ends on a certain day. What happened later, the model can&rsquo;t know. But it doesn&rsquo;t notice that by itself.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A team trains a classifier for &ldquo;good text&rdquo;, with encyclopedia articles as good examples and random web pages as bad ones. What will the finished language model be worse at?</>,
            options: ["Facts", "Everyday conversation, dialects and jokes", "Nothing, good text is good text"],
            answer: 1,
            explain: <>The filter has learned to like what sounds like an encyclopedia. So everyday talk gets thrown out. Every sieve has a taste, and the model inherits it.</>,
          }]}
        />

        <Backlinks items={[{ label: "Tokens", href: "/learn/text-as-numbers/tokens" }, { label: "Sanity checks", href: "/learn/data-workflow/sanity-checks" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models", label: "One job: the next word" }} next={{ href: "/learn/large-language-models/fill-or-carry-on", label: "Fill the gap, or carry on?" }} />
    </article>
  );
}
