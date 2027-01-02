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
import { CutPiecesLab } from "@/components/labs/CutPiecesLab";

export const metadata = {
  title: "Cutting documents, finding the right piece — Manifold",
  description:
    "How large should the pieces be, should they overlap, and should you search by words or by meaning? Measured with 600 quiz questions of this very site and all its pages: which cut and which search finds the page where the answer stands.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.find as unknown as { pages: number; questions: number } & Record<string, { pieces: number; words: number[]; meaning: number[]; both: number[] }>;
const SIZES = ["40", "120", "360", "whole page"];
const codeCut = `import numpy as np

text = ("If the lift gets stuck, call the caretaker. His number is on the red board. "
        "In winter the front steps are often icy, so use the side door.").split()

def cut(words, size, overlap):
    step = size - overlap
    return [" ".join(words[a:a + size]) for a in range(0, max(1, len(words) - overlap), step)]

for size, overlap in [(8, 0), (12, 0), (12, 5)]:
    pieces = cut(text, size, overlap)
    whole = any("lift" in p and "red board" in p for p in pieces)
    print(f"size {size}, overlap {overlap}: {len(pieces)} pieces, question and answer together: {whole}")

# Several lists of hits into one: 1 / (60 + place), added up. No scores needed that could be compared.
by_words   = ["page 7", "page 2", "page 9"]
by_meaning = ["page 2", "page 4", "page 7"]
points = {}
for hits in (by_words, by_meaning):
    for place, page in enumerate(hits, 1):
        points[page] = points.get(page, 0) + 1 / (60 + place)
print(sorted(points, key=points.get, reverse=True))`;
const outCut = `size 8, overlap 0: 4 pieces, question and answer together: False
size 12, overlap 0: 3 pieces, question and answer together: False
size 12, overlap 5: 4 pieces, question and answer together: False
['page 2', 'page 7', 'page 4', 'page 9']`;

export default function CuttingDocumentsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Cutting documents, finding the right piece</>}
        intro={<>&ldquo;His number is on the red board.&rdquo; Whose number? That was in the last piece, and the last piece wasn&rsquo;t found.</>}
      />

      <div className="lesson">
        <h2>Why cut at all?</h2>
        <p>
          A handbook has 300 pages. You can&rsquo;t put all of it into every prompt, and even where it fits, it&rsquo;s <Link href={`${R}/long-inputs`} style={link}>slow and distracting</Link>. So it&rsquo;s cut into pieces, and only the best few are used. The cut is a compromise:
        </p>
        <Facts
          head={["", "Small pieces", "Large pieces"]}
          rows={[["what it’s about", "one thing, easy to recognise", "many things, a bit of everything"], ["context", "“His number”. Whose?", "it’s there"], ["in the prompt", "room for many of them", "room for few"]]}
        />

        <PredictPrompt
          accent={BLUE}
          prompt={<>I took {F.questions} quiz questions from this website and searched for the page each one stands on, among {F.pages}. Which search finds more: by common words, or by meaning (vectors from a neural network)?</>}
          options={["By words", "By meaning", "Both together"]}
          nudge="Locked in. The lower half of the lab has the numbers."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>In the upper half, find a cut that keeps the bold sentences together, first without and then with an overlap. In the lower half, go through the four sizes and compare the three ways of searching.</>}
          insight={<>Searching by words beats searching by meaning at every size, and the gap grows with the pieces. With whole pages, it&rsquo;s {share(F["whole page"].words[0])} against {share(F["whole page"].meaning[0])}. Meaning works best on small pieces and gets worse as they grow, because a vector for a whole page is a blur of everything on it. Both together is best everywhere, at around {share(F["120"].both[0])} to {share(F["360"].both[0])}.</>}
        >
          <CutPiecesLab />
        </LabFrame>

        <Facts
          head={["Right page first", "Pieces", "by words", "by meaning", "both"]}
          nums={[1, 2, 3, 4]}
          rows={SIZES.map((s) => [s === "whole page" ? s : `${s} words`, big(F[s].pieces), share(F[s].words[0]), share(F[s].meaning[0]), share(F[s].both[0])])}
        />
        <p>
          Two things stand out. For searching by words, the size of the pieces hardly matters: from {share(F["40"].words[0])} to {share(F["whole page"].words[0])}. And even the best way puts the right page first for only two questions in five. Among the first five pieces, it&rsquo;s {share(F["40"].both[1])} to {share(F["whole page"].both[1])}. Quiz questions use other words than the pages they test, and that&rsquo;s what makes it hard. So in a real system, fetch several pieces, not one.
        </p>

        <h2>By words or by meaning?</h2>
        <ul>
          <li><strong>By words</strong> (TF-IDF, or its better sister BM25) finds names, part numbers and technical terms with certainty. But if you ask about the &ldquo;car&rdquo;, it doesn&rsquo;t find the &ldquo;vehicle&rdquo;.</li>
          <li><strong>By meaning</strong> turns the question and each piece into a vector and looks for the <Link href="/learn/text-as-numbers/the-angle" style={link}>smallest angle</Link>. It finds the vehicle. But it easily confuses error 4012 with error 4013.</li>
          <li><strong>Both</strong>, and then the two lists are merged. That&rsquo;s nearly always a good default.</li>
        </ul>
        <CodeBlock setup={""} fromScratch={codeCut} />
        <CodeOutput>{outCut}</CodeOutput>
        <p>The last lines show the usual way of merging. It looks only at the <em>places</em> in the two lists, not at the scores, because those can&rsquo;t be compared. Page 2 wins, because both lists have it near the top.</p>

        <h2>What helps beyond that</h2>
        <Facts
          head={["Trick", "What it does"]}
          rows={[
            ["cut at headings and paragraphs", "no sentence gets torn apart"],
            ["put the title in front of each piece", "“His number” now stands under “If the lift gets stuck”"],
            ["search with small pieces, pass on large ones", "found precisely, read with context"],
            ["a second look", "a slower model reads the question and each of the best 30 pieces together and sorts them anew"],
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your users type order numbers like &ldquo;KX-2291-B&rdquo;. The search by meaning brings similar numbers, but not the right one. What do you do?</>,
            options: ["A larger embedding model", "Add a search by words", "Smaller pieces"],
            answer: 1,
            explain: <>For a vector, KX-2291-B and KX-2292-B are practically the same. A search by words sees at once whether the string is there. That&rsquo;s exactly its strength.</>,
          }]}
        />

        <Backlinks items={[{ label: "The angle between two texts", href: "/learn/text-as-numbers/the-angle" }, { label: "Looking things up first", href: `${R}/looking-things-up` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/looking-things-up", label: "Looking things up first (RAG)" }} next={{ href: "/learn/large-language-models/tools-and-agents", label: "Tools and agents" }} />
    </article>
  );
}
