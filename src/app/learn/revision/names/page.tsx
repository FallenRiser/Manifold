import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { NameIndex } from "@/components/NameIndex";
import { SEARCH_INDEX } from "@/lib/searchIndex";

export const metadata = {
  title: "What books call it — Manifold",
  description: "Every standard name of the deep learning tracks, from AdaGrad to zero-shot classification, with the page that explains it. Read a name, say what it means, then check.",
};

const LIME = "var(--c-fundamentals)";
const ROWS = SEARCH_INDEX.flatMap((p) => (p.names ?? []).map((name) => ({ name, title: p.title, track: p.track, href: p.href }))).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));

export default function NamesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>What books call it</>}
        intro={<>You know that a writer can learn &ldquo;with the answer in hand&rdquo;. A question asks about teacher forcing. It&rsquo;s the same thing. Here&rsquo;s every name, with the page behind it.</>}
      />

      <div className="lesson">
        <p>
          The pages on this site say things in plain words first. Tests, papers and job interviews use the standard names. This list joins the two. The same names stand under the introduction of each page, and the search at the top knows them as well.
        </p>
        <Callout color={LIME} title={<>How to study with it</>}>
          Cover the right side. Read a name and say in one sentence what it is and what it&rsquo;s good for. If the sentence doesn&rsquo;t come, follow the link. Ten names a day are enough.
        </Callout>
        <NameIndex rows={ROWS} />
      </div>

      <PrevNext prev={{ href: "/learn/revision/search-and-logic", label: "Search, logic and uncertainty" }} next={{ href: "/practice", label: "What’s still waiting for you", lead: "" }} />
    </article>
  );
}
